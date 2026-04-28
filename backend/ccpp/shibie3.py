import os
import sys
import warnings
import librosa
import numpy as np
from keras.models import model_from_json
from tensorflow.keras.preprocessing.sequence import pad_sequences
from funasr import AutoModel
from pypinyin import lazy_pinyin, Style
from pydub import AudioSegment

# 获取当前脚本路径
current_dir = os.path.dirname(os.path.abspath(__file__))

# ✅ 设置拼音模型路径
pypinyin_model_path = os.path.join(current_dir, 'chinese')
sys.path.insert(0, pypinyin_model_path)

print(f"pypinyin模型加载路径: {pypinyin_model_path}")

# 设置模型缓存路径
os.environ["FUNASR_CACHE"] = current_dir
os.environ["MODELSCOPE_CACHE"] = current_dir

# ========== 输入输出路径 ==========
input_audio_path = os.path.join(current_dir, 'input', '123.mp3')
output_dir = os.path.join(current_dir, 'output')
os.makedirs(output_dir, exist_ok=True)

# ========== Step 1: 加载语音识别模型并识别中文+时间戳 ==========
print("加载语音识别模型...")
asr_model = AutoModel(model="paraformer-zh", disable_update=True)
asr_result = asr_model.generate(input=input_audio_path, timestamp=True)
print("语音识别完成。")

# ========== Step 2: 加载音频文件 ==========
file_ext = os.path.splitext(input_audio_path)[1][1:].lower()
full_audio = AudioSegment.from_file(input_audio_path, format=file_ext)
audio_length_ms = len(full_audio)

# ========== Step 3: 分割字符音频并转拼音 ==========
print("开始分割音频并提取拼音...")
char_segments = []
extend_ms = 400  # 延长100ms

for idx, item in enumerate(asr_result):
    text = item['text'].replace(" ", "")
    timestamps = item['timestamp']
    pinyins = lazy_pinyin(text, style=Style.TONE2, tone_sandhi=True)

    for i, (start, end) in enumerate(timestamps):
        if i >= len(text):
            continue

        # 延长时间戳（不超过边界）
        start_ext = max(0, start )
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

print(f"\n共分割出 {len(char_segments)} 个字符的音频片段。")

# ========== Step 4: 加载声调识别模型 ==========
print("\n加载声调识别模型...")
with open('model.json', 'r') as json_file:
    model_json = json_file.read()
tone_model = model_from_json(model_json)
tone_model.load_weights("model.h5")
tone_model.compile(loss='categorical_crossentropy', optimizer='adam', metrics=['categorical_accuracy'])
print("声调模型加载完成。")

# ========== Step 5: 声调预测 ==========
print("\n开始逐字声调识别：")
for i, item in enumerate(char_segments):
    try:
        y, sr = librosa.load(item["path"], duration=1.5)
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=80)
        padded_mfcc = np.asarray([pad_sequences(mfcc, padding='post', maxlen=60)])
        test_data = np.transpose(padded_mfcc, (0, 2, 1))

        prediction = tone_model.predict(test_data)
        tone_idx = np.where((prediction > 0.5).astype("int32")[0] == 1)[0][0]
        tone = tone_idx + 1
        confidence = "{:.2%}".format(prediction[0][tone_idx])

        print(f"{i+1}. 字：{item['char']} | 拼音：{item['pinyin']} | 预测声调：Tone {tone} | 置信度：{confidence}")
    except Exception as e:
        print(f"{i+1}. 字：{item['char']} - 出错：{str(e)}")

print("\n全部处理完成。")
