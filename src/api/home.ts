import { apiFetch } from './base';
import type {
  HotTopic,
  DailyPoetry,
  RecommendedVocabulary,
  ListeningItem,
} from '../types';

// 获取热议话题
export async function getHotTopics() {
  return apiFetch<HotTopic[]>('/home/hot-topics');
}

// 获取每日诗词
export async function getDailyPoetry() {
  return apiFetch<DailyPoetry>('/home/daily-poetry');
}

// 获取推荐词汇
export async function getRecommendedVocabulary() {
  return apiFetch<RecommendedVocabulary[]>('/home/recommended-vocabulary');
}

// 获取听力推荐
export async function getListeningItems() {
  return apiFetch<ListeningItem[]>('/home/listening-items');
}
