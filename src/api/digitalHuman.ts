import { apiFetch } from './base';

export async function getDigitalHumanStream(message: string, emotion?: string) {
  return apiFetch<{
    videoUrl: string;
    audioUrl: string;
    state: string;
    subtitles: { text: string; timestamp: number }[];
  }>(`/digital-human/stream`, {
    method: 'POST',
    body: { message, emotion },
  });
}
