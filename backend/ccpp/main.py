import os
import numpy as np
from pydub import AudioSegment
import soundfile as sf
from speechbrain.inference import SepformerSeparation as separator
from resemblyzer import VoiceEncoder, preprocess_wav
from keras.models import model_from_json
from tensorflow.keras.preprocessing.sequence import pad_sequences
import librosa
from funasr import AutoModel
from pypinyin import lazy_pinyin, Style
import sounddevice as sd
import time
import random

# 路径配置
input_dir = "ori"
output_dir = "separated"
ref_dir = "ref"
model_dir = r"E:\torch_models\speechbrain\sepformer-wsj02mix"
model_json_path = "model.json"
model_weights_path = "model.h5"

# 预设的5句常用中文句子
PRESET_SENTENCES = [
    "今天天气真不错",
    "我们一起学习中文",
    "这个苹果很甜",
    "明天要去公园玩",
    "祝你生日快乐"
]

os.makedirs(output_dir, exist_ok=True)
os.makedirs(ref_dir, exist_ok=True)

# 1. 格式转换为 8kHz 单声道 wav
def ensure_8k_wav(input_path, output_path):
    audio = AudioSegment.from_file(input_path)
    audio = audio.set_frame_rate(8000).set_channels(1).set_sample_width(2)
    audio.export(output_path, format="wav")

# 2. 加载分离模型
sep_model = separator.from_hparams(
    source=model_dir,
    savedir=model_dir,
    run_opts={"local_files_only": True}
)

# 3. 加载说话人声纹模型
encoder = VoiceEncoder()

# 4. 比对分离结果与参考音频
def compare_voice(source_path, spk1_embed, spk2_embed):
    wav = preprocess_wav(source_path)
    embed = encoder.embed_utterance(wav)
    sim1 = np.inner(embed, spk1_embed)
    sim2 = np.inner(embed, spk2_embed)
    return sim1, sim2

def find_match(sim1, sim2):
    if max(sim1, sim2) < 0.5:
        return None
    return "Spk1" if sim1 > sim2 else "Spk2"

# 5. 加载声调识别模型
def load_tone_model():
    with open(model_json_path, 'r') as json_file:
        model_json = json_file.read()
    tone_model = model_from_json(model_json)
    tone_model.load_weights(model_weights_path)
    tone_model.compile(loss='categorical_crossentropy', optimizer='adam', metrics=['categorical_accuracy'])
    return tone_model

def tone_predict(audio_path, tone_model):
    # 逐字声调识别流程，返回每个字的声调和置信度
    # 1. ASR识别
    asr_model = AutoModel(model="models/iic/speech_seaco_paraformer_large_asr_nat-zh-cn-16k-common-vocab8404-pytorch", disable_update=True)
    asr_result = asr_model.generate(input=audio_path, timestamp=True)
    # 2. 分割音频片段
    file_ext = os.path.splitext(audio_path)[1][1:].lower()
    full_audio = AudioSegment.from_file(audio_path, format=file_ext)
    audio_length_ms = len(full_audio)
    char_segments = []
    extend_ms = 400
    for idx, item in enumerate(asr_result):
        text = item['text'].replace(" ", "")
        timestamps = item['timestamp']
        pinyins = lazy_pinyin(text, style=Style.TONE2, tone_sandhi=True)
        for i, (start, end) in enumerate(timestamps):
            if i >= len(text):
                continue
            start_ext = max(0, start)
            end_ext = min(audio_length_ms, end + extend_ms)
            segment = full_audio[start_ext:end_ext]
            segment_filename = f"char_{idx+1}_{i+1}.mp3"
            segment_path = os.path.join(output_dir, segment_filename)
            segment.export(segment_path, format="mp3")
            char_segments.append({
                "path": segment_path,
                "char": text[i],
                "pinyin": pinyins[i]
            })
    # 3. 逐字声调识别
    results = []
    for i, item in enumerate(char_segments):
        try:
            y, sr = librosa.load(item["path"], duration=1.5)
            mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=80)
            padded_mfcc = np.asarray([pad_sequences(mfcc, padding='post', maxlen=60)])
            test_data = np.transpose(padded_mfcc, (0, 2, 1))
            prediction = tone_model.predict(test_data)
            tone_idx = np.where((prediction > 0.5).astype("int32")[0] == 1)[0][0]
            tone = tone_idx + 1
            confidence = float(prediction[0][tone_idx])
            results.append({
                "char": item['char'],
                "pinyin": item['pinyin'],
                "tone": tone,
                "confidence": confidence
            })
        except Exception as e:
            results.append({
                "char": item['char'],
                "pinyin": item['pinyin'],
                "tone": None,
                "confidence": 0.0,
                "error": str(e)
            })
    return results

def print_tone_results(speaker, results):
    print(f"\n===== {speaker} 声调识别结果 =====")
    for i, item in enumerate(results):
        if item.get("tone") is not None:
            print(f"{i+1}. 字：{item['char']} | 拼音：{item['pinyin']} | 预测声调：Tone {item['tone']} | 置信度：{item['confidence']:.2%}")
        else:
            print(f"{i+1}. 字：{item['char']} | 拼音：{item['pinyin']} | 识别失败：{item.get('error','')}")

def calculate_score(results):
    """计算置信度平均值作为评分"""
    valid_results = [r for r in results if r.get("tone") is not None]
    if not valid_results:
        return 0.0
    avg_confidence = sum(r["confidence"] for r in valid_results) / len(valid_results)
    score = avg_confidence * 100  # 转换为百分制
    return score

def detect_first_speaker(audio_path, speaker1, speaker2):
    """检测最先说话的人"""
    try:
        # 使用ASR模型获取时间戳
        asr_model = AutoModel(model="models/iic/speech_seaco_paraformer_large_asr_nat-zh-cn-16k-common-vocab8404-pytorch", disable_update=True)
        asr_result = asr_model.generate(input=audio_path, timestamp=True)
        
        if not asr_result:
            return None, 0
        
        # 获取第一个说话的时间戳
        first_start_time = float('inf')
        first_speaker = None
        
        for item in asr_result:
            if item['timestamp']:
                start_time = item['timestamp'][0][0]  # 第一个字的开始时间
                if start_time < first_start_time:
                    first_start_time = start_time
                    # 这里我们简单假设：如果时间戳很早，可能是第一个说话的人
                    # 实际应用中可能需要更复杂的逻辑来判断说话人
                    first_speaker = speaker1  # 暂时假设是speaker1，实际需要更精确的判断
        
        return first_speaker, first_start_time
    except Exception as e:
        print(f"检测最先说话人时出错: {e}")
        return None, 0

# 新增：录音函数
def record_audio(filename, duration=5, samplerate=16000):
    print(f"请在3秒后开始说话，录音时长{duration}秒...")
    time.sleep(3)
    print("开始录音...")
    recording = sd.rec(int(duration * samplerate), samplerate=samplerate, channels=1, dtype='float32')
    sd.wait()
    sf.write(filename, recording, samplerate)
    print(f"录音已保存为：{filename}")

if __name__ == "__main__":
    # Step 0: 实时录音和输入名字
    print("=== 实时录制选手1参考音频 ===")
    player1_name = input("请输入选手1的名字：").strip()
    ref1_path = os.path.join(ref_dir, "spk1.wav")
    record_audio(ref1_path, duration=5)
    print("=== 实时录制选手2参考音频 ===")
    player2_name = input("请输入选手2的名字：").strip()
    ref2_path = os.path.join(ref_dir, "spk2.wav")
    record_audio(ref2_path, duration=5)
    
    # 显示预设句子
    print("\n" + "="*60)
    print("📝 比赛内容：请选手们朗读以下句子")
    print("="*60)
    random_sentence = random.choice(PRESET_SENTENCES)
    print(f"🎲 随机抽取的句子：{random_sentence}")
    print("="*60)
    print("💡 提示：请两位选手同时朗读这些句子，抢答加分！")
    print("="*60)
    
    input("按回车键开始录制混合音频...")
    
    print("=== 实时录制混合音频 ===")
    mix_path = os.path.join(input_dir, "mix.wav")
    record_audio(mix_path, duration=8)
    # Step 1: 加载参考说话人嵌入
    spk1_embed = encoder.embed_utterance(preprocess_wav(ref1_path))
    spk2_embed = encoder.embed_utterance(preprocess_wav(ref2_path))
    # Step 2: 加载声调识别模型
    tone_model = load_tone_model()
    # Step 3: 只处理混合音频 mix.wav
    filename = "mix.wav"
    name, ext = os.path.splitext(filename)
    print(f"\n🌀 正在处理混合音频：{filename}")
    input_path = os.path.join(input_dir, filename)
    tmp_wav_path = os.path.join(output_dir, f"{name}_8k.wav")
    ensure_8k_wav(input_path, tmp_wav_path)
    # Step 4: 分离
    print("🔍 分离语音中...")
    est_sources = sep_model.separate_file(path=tmp_wav_path)
    source1 = est_sources[:, :, 0].detach().cpu().squeeze().numpy()
    source2 = est_sources[:, :, 1].detach().cpu().squeeze().numpy()
    out1_path = os.path.join(output_dir, f"{name}_source1.wav")
    out2_path = os.path.join(output_dir, f"{name}_source2.wav")
    sf.write(out1_path, source1, 8000)
    sf.write(out2_path, source2, 8000)
    # Step 5: 说话人识别
    sim1_1, sim1_2 = compare_voice(out1_path, spk1_embed, spk2_embed)
    sim2_1, sim2_2 = compare_voice(out2_path, spk1_embed, spk2_embed)
    speaker1 = player1_name if find_match(sim1_1, sim1_2) == "Spk1" else player2_name
    speaker2 = player1_name if find_match(sim2_1, sim2_2) == "Spk1" else player2_name
    print(f"\n🔎 音轨归属判断：")
    print(f"🗣 音轨1 属于: {speaker1}")
    print(f"🗣 音轨2 属于: {speaker2}")
    
    # Step 6: 分别做声调识别和评分
    print("\n" + "="*50)
    print("🎯 最终评分结果")
    print("="*50)
    
    # 检测最先说话的人
    first_speaker, first_time = detect_first_speaker(mix_path, speaker1, speaker2)
    print(f"\n⚡ 抢答检测：最先说话时间 {first_time:.2f}秒")
    
    # 处理第一个说话人
    results1 = tone_predict(out1_path, tone_model)
    score1 = calculate_score(results1)
    
    # 抢答加分（最先说话的人加5分）
    bonus1 = 5.0 if speaker1 == first_speaker else 0.0
    final_score1 = score1 + bonus1
    
    print(f"\n🏆 {speaker1} 评分详情:")
    print(f"   基础评分: {score1:.1f}/100")
    if bonus1 > 0:
        print(f"   抢答加分: +{bonus1:.1f}")
    print(f"   最终评分: {final_score1:.1f}/100")
    print_tone_results(speaker1, results1)
    
    # 处理第二个说话人
    results2 = tone_predict(out2_path, tone_model)
    score2 = calculate_score(results2)
    
    # 抢答加分
    bonus2 = 5.0 if speaker2 == first_speaker else 0.0
    final_score2 = score2 + bonus2
    
    print(f"\n🏆 {speaker2} 评分详情:")
    print(f"   基础评分: {score2:.1f}/100")
    if bonus2 > 0:
        print(f"   抢答加分: +{bonus2:.1f}")
    print(f"   最终评分: {final_score2:.1f}/100")
    print_tone_results(speaker2, results2)
    
    # 显示最终排名
    print("\n" + "="*50)
    print("🏅 最终排名")
    print("="*50)
    if final_score1 > final_score2:
        print(f"🥇 第一名: {speaker1} ({final_score1:.1f}分)")
        print(f"🥈 第二名: {speaker2} ({final_score2:.1f}分)")
    elif final_score2 > final_score1:
        print(f"🥇 第一名: {speaker2} ({final_score2:.1f}分)")
        print(f"🥈 第二名: {speaker1} ({final_score1:.1f}分)")
    else:
        print(f"🤝 并列第一: {speaker1} 和 {speaker2} ({final_score1:.1f}分)")
    
    print("\n全部处理完成。") 