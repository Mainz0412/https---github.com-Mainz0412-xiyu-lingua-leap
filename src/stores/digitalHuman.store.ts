import { create } from 'zustand';

// 数字人 Store 状态接口
interface DigitalHumanState {
  digitalHumanMessage: string;
  digitalHumanSpeaking: boolean;
  setDigitalHumanMessage: (message: string) => void;
  setDigitalHumanSpeaking: (speaking: boolean) => void;
  updateDigitalHumanState: (message: string, speaking: boolean) => void;
  resetDigitalHuman: () => void;
}

// 默认数字人状态
export const defaultDigitalHumanMessage = '你好！让我们学中文，出发喽~';
export const defaultDigitalHumanSpeaking = true;

// 创建数字人 Store
export const useDigitalHumanStore = create<DigitalHumanState>((set, get) => ({
  digitalHumanMessage: defaultDigitalHumanMessage,
  digitalHumanSpeaking: defaultDigitalHumanSpeaking,

  // 设置数字人消息
  setDigitalHumanMessage: (message: string) => {
    set({ digitalHumanMessage: message });
  },

  // 设置数字人说话状态
  setDigitalHumanSpeaking: (speaking: boolean) => {
    set({ digitalHumanSpeaking: speaking });
  },

  // 同时更新消息和说话状态
  updateDigitalHumanState: (message: string, speaking: boolean) => {
    set({
      digitalHumanMessage: message,
      digitalHumanSpeaking: speaking,
    });
  },

  // 重置数字人状态
  resetDigitalHuman: () => {
    set({
      digitalHumanMessage: defaultDigitalHumanMessage,
      digitalHumanSpeaking: defaultDigitalHumanSpeaking,
    });
  },
}));
