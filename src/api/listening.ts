import { apiFetch } from './base';
import {
  ListeningRecommendation,
  ListeningCategory,
  ListeningDetail,
  ListeningComment,
  DailyOverview,
} from '../types';

export async function getDailySummary() {
  return apiFetch<string[]>('/listening/daily-summary');
}

export async function getListeningRecommendations() {
  return apiFetch<ListeningRecommendation[]>('/listening/recommendations');
}

export async function getHskListeningSets() {
  return apiFetch<ListeningRecommendation[]>('/listening/hsk-sets');
}
export async function getListeningCategories() {
  return apiFetch<ListeningCategory[]>('/listening/categories');
}

export async function getListeningDetail(id: number) {
  return apiFetch<ListeningDetail>(`/listening/${id}`);
}

export async function getRelatedListening(id: number) {
  return apiFetch<ListeningRecommendation[]>(`/listening/${id}/related`);
}

export async function getListeningComments(id: number) {
  return apiFetch<ListeningComment[]>(`/listening/${id}/comments`);
}

export async function addListeningComment(
  id: number,
  author: string,
  content: string
) {
  return apiFetch<ListeningComment>(`/listening/${id}/comments`, {
    method: 'POST',
    body: JSON.stringify({ author, content }),
  });
}

export async function likeListening(id: number) {
  return apiFetch<{ likes: number }>(`/listening/${id}/like`, {
    method: 'POST',
  });
}

export async function getDailyOverview() {
  return apiFetch<DailyOverview>('/listening/daily-overview');
}
