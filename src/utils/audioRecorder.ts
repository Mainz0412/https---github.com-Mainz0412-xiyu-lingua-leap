/**
 * 录音功能类
 */
export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  // 新增音频上下文和分析器
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private isRecording: boolean = false;
  private startTime: number = 0;
  private maxDuration: number = 60000; // 默认最大录音时长（毫秒）
  private timeoutId: number | null = null;
  public readonly initializationError:
    | 'mediaDevicesUnavailable'
    | 'permissionDenied'
    | 'other'
    | null = null;

  /**
   * 请求麦克风权限并初始化录音器
   * @param options 可选配置
   */
  async initialize(options?: { maxDuration?: number }): Promise<boolean> {
    // @ts-expect-error - Resetting readonly property for re-initialization
    this.initializationError = null;
    try {
      if (options?.maxDuration) {
        this.maxDuration = options.maxDuration;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error(
          'navigator.mediaDevices.getUserMedia is not available. ' +
            'This might be because the page is not served over HTTPS or localhost, ' +
            'or the browser does not support this API.'
        );
        // @ts-expect-error - Assigning to readonly property
        this.initializationError = 'mediaDevicesUnavailable';
        return false;
      }

      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';

      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: mimeType,
      });

      this.mediaRecorder.ondataavailable = event => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };
      // 在初始化时创建 AudioContext 和 AnalyserNode，避免后续重复创建
      this.audioContext = new AudioContext();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      const source = this.audioContext.createMediaStreamSource(this.stream);
      source.connect(this.analyser);

      return true;
    } catch (error: unknown) {
      console.error('麦克风初始化失败:', error);
      if (error instanceof Error) {
        if (
          error.name === 'NotAllowedError' ||
          error.name === 'PermissionDeniedError'
        ) {
          // @ts-expect-error - Assigning to readonly property
          this.initializationError = 'permissionDenied';
        } else if (error.name === 'NotFoundError') {
          // @ts-expect-error - Assigning to readonly property
          this.initializationError = 'other';
          console.warn(
            'Initialization failed with NotFoundError, possibly no microphone or other issue.'
          );
        } else {
          // @ts-expect-error - Assigning to readonly property
          this.initializationError = 'other';
        }
      } else {
        // @ts-expect-error - Assigning to readonly property
        this.initializationError = 'other';
        console.error('An unexpected non-Error type was thrown:', error);
      }
      return false;
    }
  }

  /**
   * 开始录音
   * @param options 录音选项
   */
  startRecording(options?: { maxDuration?: number }): void {
    if (!this.mediaRecorder) {
      console.error('录音器未初始化');
      return;
    }

    if (options?.maxDuration) {
      this.maxDuration = options.maxDuration;
    }

    this.audioChunks = [];
    this.startTime = Date.now();

    // 设置最大录音时间
    if (this.maxDuration > 0) {
      this.timeoutId = window.setTimeout(() => {
        if (this.isRecording) {
          this.stopRecording();
        }
      }, this.maxDuration);
    }

    // 每1秒收集一段数据
    this.mediaRecorder.start(1000);
    this.isRecording = true;
  }

  /**
   * 停止录音
   * @returns 录音数据Blob对象
   */
  async stopRecording(): Promise<Blob | null> {
    return new Promise(resolve => {
      if (!this.mediaRecorder || !this.isRecording) {
        console.error('录音器未初始化或未在录音中');
        resolve(null);
        return;
      }

      // 清除自动停止计时器
      if (this.timeoutId) {
        clearTimeout(this.timeoutId);
        this.timeoutId = null;
      }

      const recordingDuration = Date.now() - this.startTime;

      this.mediaRecorder.onstop = () => {
        const mimeType = this.mediaRecorder?.mimeType || 'audio/wav';
        const audioBlob = new Blob(this.audioChunks, {
          type: mimeType,
        });
        this.audioChunks = [];
        this.isRecording = false;
        console.log(
          `录音完成，时长: ${recordingDuration}ms, 大小: ${audioBlob.size} bytes`
        );
        resolve(audioBlob);
      };

      this.mediaRecorder.stop();
    });
  }

  /**
   * 暂停录音
   */
  pauseRecording(): void {
    if (
      this.mediaRecorder &&
      this.isRecording &&
      this.mediaRecorder.state === 'recording'
    ) {
      this.mediaRecorder.pause();
    }
  }

  /**
   * 恢复录音
   */
  resumeRecording(): void {
    if (
      this.mediaRecorder &&
      this.isRecording &&
      this.mediaRecorder.state === 'paused'
    ) {
      this.mediaRecorder.resume();
    }
  }

  /**
   * 获取当前录音音量
   * @returns 音量级别（0-100）
   */
  async getVolume(): Promise<number> {
    if (!this.analyser) return 0;
    // 直接使用已创建的 AnalyserNode 读取频率数据
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);
    const average =
      dataArray.reduce((sum, value) => sum + value, 0) / bufferLength;
    return Math.min(100, Math.round(average * 2));
  }

  /**
   * 检查是否在录音中
   */
  isRecordingActive(): boolean {
    return this.isRecording;
  }

  /**
   * 获取已录制时长（毫秒）
   */
  getElapsedTime(): number {
    if (!this.isRecording || this.startTime === 0) return 0;
    return Date.now() - this.startTime;
  }

  /**
   * 销毁录音器，释放资源
   */
  destroy(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    // 关闭音频上下文
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
      this.analyser = null;
    }
    this.mediaRecorder = null;
    this.isRecording = false;
    this.startTime = 0;
  }
}
