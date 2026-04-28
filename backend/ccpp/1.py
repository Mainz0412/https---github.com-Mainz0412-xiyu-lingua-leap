from speechbrain.inference import SepformerSeparation as separator
from speechbrain.dataio.dataio import read_audio
from resemblyzer import VoiceEncoder, preprocess_wav
from pydub import AudioSegment
import numpy as np
import sounddevice as sd
import soundfile as sf
import os

# --- 路径配置 ---
input_dir = "ori"
output_dir = "separated"
ref_dir = "ref"
model_dir = r"E:\torch_models\speechbrain\sepformer-wsj02mix"

os.makedirs(output_dir, exist_ok=True)
os.makedirs(ref_dir, exist_ok=True)

# --- 1. 录制两个说话人参考样本 ---
def record_reference_speakers():
    duration = 5  # 秒
    samplerate = 16000
    for i in [1, 2]:
        print(f"\n🎙️ 现在开始录制说话人 {i}，请说话...")
        recording = sd.rec(int(duration * samplerate), samplerate=samplerate, channels=1, dtype='float32')
        sd.wait()
        out_path = os.path.join(ref_dir, f"spk{i}.wav")
        sf.write(out_path, recording, samplerate)
        print(f"✅ 已保存为：{out_path}")

# --- 2. 格式转换为 8kHz 单声道 wav ---
def ensure_8k_wav(input_path, output_path):
    audio = AudioSegment.from_file(input_path)
    audio = audio.set_frame_rate(8000).set_channels(1).set_sample_width(2)
    audio.export(output_path, format="wav")

# --- 3. 加载分离模型 ---
model = separator.from_hparams(
    source=model_dir,
    savedir=model_dir,
    run_opts={"local_files_only": True}
)

# --- 4. 加载说话人声纹模型 ---
encoder = VoiceEncoder()

# --- 5. 比对分离结果与参考音频 ---
def compare_voice(source_path, spk1_embed, spk2_embed):
    wav = preprocess_wav(source_path)
    embed = encoder.embed_utterance(wav)
    sim1 = np.inner(embed, spk1_embed)
    sim2 = np.inner(embed, spk2_embed)
    return sim1, sim2

# --- 主流程 ---
if __name__ == "__main__":
    # Step 1: 录音（可注释掉跳过）
    record_reference_speakers()

    # Step 2: 加载参考嵌入
    spk1_embed = encoder.embed_utterance(preprocess_wav(os.path.join(ref_dir, "spk1.wav")))
    spk2_embed = encoder.embed_utterance(preprocess_wav(os.path.join(ref_dir, "spk2.wav")))

    # Step 3: 遍历 ori 中混合音频
    for filename in os.listdir(input_dir):
        name, ext = os.path.splitext(filename)
        if ext.lower() not in [".mp3", ".wav"]:
            continue

        print(f"\n🌀 正在处理混合音频：{filename}")
        input_path = os.path.join(input_dir, filename)
        tmp_wav_path = os.path.join(output_dir, f"{name}_8k.wav")
        ensure_8k_wav(input_path, tmp_wav_path)

        # Step 4: 分离
        print("🔍 分离语音中...")
        est_sources = model.separate_file(path=tmp_wav_path)
        source1 = est_sources[:, :, 0].detach().cpu().squeeze().numpy()
        source2 = est_sources[:, :, 1].detach().cpu().squeeze().numpy()

        out1_path = os.path.join(output_dir, f"{name}_source1.wav")
        out2_path = os.path.join(output_dir, f"{name}_source2.wav")
        sf.write(out1_path, source1, 8000)
        sf.write(out2_path, source2, 8000)

        # Step 5: 比对
        sim1_1, sim1_2 = compare_voice(out1_path, spk1_embed, spk2_embed)
        sim2_1, sim2_2 = compare_voice(out2_path, spk1_embed, spk2_embed)

        print(f"\n🎯 分离结果对比:")
        print(f"▶ 源音轨1 - 相似度 with Spk1: {sim1_1:.3f}, with Spk2: {sim1_2:.3f}")
        print(f"▶ 源音轨2 - 相似度 with Spk1: {sim2_1:.3f}, with Spk2: {sim2_2:.3f}")

        # Step 6: 判断归属
        def find_match(sim1, sim2):
            if max(sim1, sim2) < 0.5:
                return "⚠️ 无法匹配"
            return "Spk1" if sim1 > sim2 else "Spk2"

        print(f"\n🔎 音轨归属判断：")
        print(f"🗣 音轨1 属于: {find_match(sim1_1, sim1_2)}")
        print(f"🗣 音轨2 属于: {find_match(sim2_1, sim2_2)}")
