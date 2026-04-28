import { ProficiencyLevel, SceneSummary, SceneDetail } from '../types';
import { apiFetch } from './base';

export const getScenes = () => apiFetch<SceneSummary[]>('/scenes');

export const getSceneDetails = (sceneId: string) =>
  apiFetch<SceneDetail>(`/scenes/${sceneId}`);

export const getRelatedVideos = (videoId: number) =>
  apiFetch<{
    videos: {
      id: number;
      title: string;
      thumbnail: string;
      duration: string;
      level: ProficiencyLevel;
      views: number;
    }[];
  }>(`/video/related/${videoId}`);
