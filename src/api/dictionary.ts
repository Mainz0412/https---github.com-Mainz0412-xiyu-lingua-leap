import { apiFetch, resolveMediaUrl } from './base';
import { PaginatedDictionaryEntries } from '../types';

export async function searchDictionary(query: string, page = 1, perPage = 10) {
  const params = new URLSearchParams({
    q: query,
    page: String(page),
    per_page: String(perPage),
  });
  return apiFetch<PaginatedDictionaryEntries>(
    `/dictionary/search?${params.toString()}`
  );
}

export async function pronounce(wordId: number) {
  return apiFetch<{ isCorrect: boolean; score: number; feedback: string }>(
    '/dictionary/pronounce',
    {
      method: 'POST',
      body: { word_id: wordId },
    }
  );
}

export async function pronounceByWord(word: string) {
  return apiFetch<{
    isCorrect: boolean;
    score: number;
    feedback: string;
    word: string;
  }>('/dictionary/pronounce', {
    method: 'POST',
    body: { word },
  });
}

export async function verifyStrokes(wordId: number) {
  return apiFetch<{
    correctOrder: boolean;
    mistakes: string[];
    wordId: number;
  }>('/dictionary/verify-strokes', {
    method: 'POST',
    body: { word_id: wordId },
  });
}

export async function verifyStrokesByWord(word: string) {
  return apiFetch<{
    correctOrder: boolean;
    mistakes: string[];
    wordId?: number;
    word: string;
  }>('/dictionary/verify-strokes', {
    method: 'POST',
    body: { word },
  });
}

export async function getDictionaryAudio(entryId: number) {
  const data = await apiFetch<{ audioUrl: string }>(
    `/dictionary/audio/${entryId}`
  );
  return resolveMediaUrl(data.audioUrl);
}

export async function getDictionaryAudioByWord(word: string) {
  const data = await apiFetch<{ audioUrl: string; word: string }>(
    '/dictionary/audio-by-word',
    {
      method: 'POST',
      body: { word },
    }
  );
  return resolveMediaUrl(data.audioUrl);
}
