import { ProficiencyLevel, PronunciationWord } from '../types';
import { apiFetch, resolveMediaUrl } from './base';

export async function getPronunciationWords(level: ProficiencyLevel) {
  return apiFetch<PronunciationWord[]>(`/pronunciation/words?level=${level}`);
}

export async function verifyPronunciation(wordId: number, audioBlob: Blob) {
  const formData = new FormData();
  formData.append('word_id', wordId.toString());
  const mimeType = audioBlob.type.split(';')[0];
  const ext = mimeType.split('/')[1] || 'webm';
  formData.append('audio', audioBlob, `recording.${ext}`);

  return apiFetch<{
    isCorrect: boolean;
    feedback: string;
    scoreDetails?: {
      pronunciation: number;
      tone: number;
      fluency: number;
      overall: number;
      accuracy?: number;
      integrity?: number;
    };
    wordDetails?: Array<{
      content: string;
      symbol: string;
      total_score: number;
      is_correct: boolean;
      error_type: 'missing' | 'extra' | 'replaced' | 'mispronounced' | null;
    }>;
  }>(`/pronunciation/verify`, {
    method: 'POST',
    body: formData,
  });
}

export async function getWordAudio(wordId: number) {
  const data = await apiFetch<{ audioUrl: string }>(
    `/pronunciation/audio/${wordId}`
  );
  return resolveMediaUrl(data.audioUrl);
}

export async function uploadUserRecording(
  audioBlob: Blob,
  metadata: { wordId?: number; userId?: string; timestamp?: number }
) {
  const formData = new FormData();
  const mimeTypeMainPart = audioBlob.type.split(';')[0];
  const fileExtension = mimeTypeMainPart.split('/')[1] || 'wav';
  formData.append('audio', audioBlob, `user_recording.${fileExtension}`);
  if (metadata.wordId) formData.append('word_id', metadata.wordId.toString());
  if (metadata.userId) formData.append('user_id', metadata.userId);
  if (metadata.timestamp)
    formData.append('timestamp', metadata.timestamp.toString());

  const result = await apiFetch<{ fileUrl: string; fileId: string }>(
    `/audio/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  return { success: true, ...result, fileUrl: resolveMediaUrl(result.fileUrl) };
}
