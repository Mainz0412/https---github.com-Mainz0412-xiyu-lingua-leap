import { create } from 'zustand';
import { AudioRecorder } from '../utils/audioRecorder';

// 音频服务 Store 状态接口
interface AudioState {
  // AudioService 实例
  audioService: AudioRecorder | null;

  // 录音机初始化状态
  recorderInitializing: boolean;
  isRecorderReady: boolean;

  // Actions
  getRecorderInstance: () => Promise<AudioRecorder | null>;
  setRecorderInitializing: (initializing: boolean) => void;
  setRecorderReady: (ready: boolean) => void;
  destroyRecorder: () => void;
}

// 创建音频 Store
export const useAudioStore = create<AudioState>((set, get) => ({
  // 初始状态
  audioService: null,
  recorderInitializing: false,
  isRecorderReady: false,

  // 设置录音机初始化状态
  setRecorderInitializing: (initializing: boolean) => {
    set({ recorderInitializing: initializing });
  },

  // 设置录音机就绪状态
  setRecorderReady: (ready: boolean) => {
    set({ isRecorderReady: ready });
  },

  // 获取录音机实例（按需初始化）
  getRecorderInstance: async (): Promise<AudioRecorder | null> => {
    const { audioService, isRecorderReady, recorderInitializing } = get();

    // 如果录音机已经初始化并就绪，直接返回
    if (audioService && isRecorderReady) {
      return audioService;
    }

    // 如果正在初始化，等待初始化完成
    if (recorderInitializing) {
      return new Promise(resolve => {
        const checkInterval = setInterval(() => {
          const currentState = get();
          if (
            !currentState.recorderInitializing &&
            currentState.isRecorderReady
          ) {
            // 初始化成功
            clearInterval(checkInterval);
            resolve(currentState.audioService);
          } else if (
            !currentState.recorderInitializing &&
            !currentState.isRecorderReady
          ) {
            // 初始化失败
            clearInterval(checkInterval);
            resolve(null);
          }
          // 仍在初始化中，继续等待
        }, 100);
      });
    }

    // 如果录音机未初始化，现在开始初始化（按需初始化）
    if (!audioService && !recorderInitializing) {
      console.log('AudioStore: Starting on-demand recorder initialization...');
      set({ recorderInitializing: true });

      try {
        const recorder = new AudioRecorder();
        const success = await recorder.initialize();

        if (success) {
          set({
            audioService: recorder,
            isRecorderReady: true,
            recorderInitializing: false,
          });
          console.log(
            'AudioStore: Recorder initialized successfully on-demand.'
          );
          return recorder;
        } else {
          set({
            audioService: recorder, // 保存实例以检查错误类型
            isRecorderReady: false,
            recorderInitializing: false,
          });
          console.error('AudioStore: Failed to initialize recorder.');
          return null;
        }
      } catch (error) {
        console.error(
          'AudioStore: Unexpected error during recorder initialization',
          error
        );
        set({
          audioService: null,
          isRecorderReady: false,
          recorderInitializing: false,
        });
        return null;
      }
    }

    // 如果录音机存在但未就绪（之前初始化失败），返回 null
    if (audioService && !isRecorderReady) {
      return null;
    }

    return audioService;
  },

  // 销毁录音机
  destroyRecorder: () => {
    const { audioService } = get();
    if (audioService) {
      console.log('AudioStore: Destroying recorder...');
      audioService.destroy();
      set({
        audioService: null,
        isRecorderReady: false,
        recorderInitializing: false,
      });
      console.log('AudioStore: Recorder destroyed.');
    }
  },
}));
