import { apiFetch } from './base';
import { AIChatResponse } from '../types';

interface ChatOptions {
  message?: string;
  audioBlob?: Blob;
  initial?: boolean;
}

export async function chat(options: ChatOptions): Promise<AIChatResponse> {
  const { message, audioBlob, initial } = options;

  if (audioBlob) {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    // 如果需要，也可以添加其他表单字段
    // formData.append('message', message || '');

    return apiFetch<AIChatResponse>('/ai/chat', {
      method: 'POST',
      body: formData,
      // 注意：当body是FormData时，浏览器会自动设置正确的Content-Type，
      // 所以我们不需要在apiFetch中手动设置headers
    });
  }

  // 对于文本或初始请求，使用JSON
  return apiFetch<AIChatResponse>('/ai/chat', {
    method: 'POST',
    body: {
      message: message || '',
      initial: initial || false,
    },
  });
}
