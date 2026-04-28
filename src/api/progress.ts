import { apiFetch } from './base';

export async function recordProgress(
  moduleType: string,
  itemId: number,
  completionData: Record<string, unknown>
) {
  let endpoint = '';
  if (moduleType === 'pronunciation') {
    endpoint = '/progress/pronunciation';
  } else if (moduleType === 'video') {
    endpoint = '/progress/video';
  } else {
    throw new Error('未知的学习模块类型');
  }

  const result = await apiFetch<{
    updatedStats: {
      totalCompleted: number;
      streak: number;
      lastAccessed: string;
      accuracyRate: number;
    };
  }>(endpoint, {
    method: 'POST',
    body: {
      ...completionData,
      item_id: itemId,
    },
  });

  return { success: true, updatedStats: result.updatedStats };
}

export async function recordVideoProgress(
  courseId: number,
  progress: number,
  currentTime: number
) {
  const result = await apiFetch<{
    lastPosition: number;
    completionStatus: 'notStarted' | 'inProgress' | 'completed';
  }>(`/progress/video`, {
    method: 'POST',
    body: {
      course_id: courseId,
      progress,
      current_time: currentTime,
    },
  });

  return { success: true, ...result };
}
