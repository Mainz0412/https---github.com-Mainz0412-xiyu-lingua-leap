import { apiFetch } from './base';

export async function getUserStats() {
  return apiFetch<{
    totalWords: number;
    completedWords: number;
    totalExerciseTime: number;
    accuracyRate: number;
    streak: number;
    lastLogin: string;
  }>(`/users/stats`);
}

export async function loginUser(email: string, password: string) {
  return apiFetch<{
    id: number;
    username: string;
    email: string;
    avatar?: string;
    created_at?: string;
    updated_at?: string;
  }>(`/users/login`, {
    method: 'POST',
    body: { email, password },
  });
}

export async function registerUser(
  username: string,
  email: string,
  password: string,
  avatar?: string
) {
  return apiFetch<{
    id: number;
    username: string;
    email: string;
    avatar?: string;
    created_at?: string;
    updated_at?: string;
  }>(`/users/register`, {
    method: 'POST',
    body: { username, email, password, avatar },
  });
}

export async function getUserProfile(userId: number) {
  return apiFetch<{
    id: number;
    username: string;
    email: string;
    avatar?: string;
    created_at?: string;
    updated_at?: string;
  }>(`/users/profile?user_id=${userId}`);
}

export async function updateUserProfile(
  userId: number,
  updates: { username?: string; avatar?: string }
) {
  return apiFetch<{
    id: number;
    username: string;
    email: string;
    avatar?: string;
    created_at?: string;
    updated_at?: string;
  }>(`/users/profile`, {
    method: 'PUT',
    body: { user_id: userId, ...updates },
  });
}
