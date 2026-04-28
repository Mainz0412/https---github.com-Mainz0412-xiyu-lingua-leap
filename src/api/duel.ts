import { apiFetch } from './base';
import { DuelStartResponse, DuelSubmitResponse } from '../types';

export async function startDuel(players: string[], targetScore: number) {
  return apiFetch<DuelStartResponse>('/duel/start', {
    method: 'POST',
    body: { players, targetScore },
  });
}

export async function submitAttempt(
  duelId: string,
  player: string,
  audio?: Blob
) {
  const formData = new FormData();
  formData.append('duel_id', duelId);
  formData.append('player', player);
  if (audio) {
    formData.append('audio', audio, 'recording.webm');
  }
  return apiFetch<DuelSubmitResponse>('/duel/submit', {
    method: 'POST',
    body: formData,
  });
}
