import {
  ProficiencyLevel,
  PronunciationWord,
  CultureCourse,
  SceneSummary,
} from '../types';
import { apiFetch } from './base';

export async function getRecommendedContent(level: ProficiencyLevel) {
  return apiFetch<{
    words: PronunciationWord[];
    courses: CultureCourse[];
    scenes: SceneSummary[];
  }>(`/content/recommendations?level=${level}`);
}
