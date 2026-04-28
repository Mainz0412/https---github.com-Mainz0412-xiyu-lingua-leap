import { apiFetch } from './base';
import { CommunityPost, CommunityComment } from '../types';

export async function getPosts() {
  return apiFetch<CommunityPost[]>('/community/posts');
}

export async function createPost(
  author: string,
  content: string,
  avatar?: string
) {
  return apiFetch<CommunityPost>('/community/posts', {
    method: 'POST',
    body: { author, content, avatar },
  });
}

export async function getPost(postId: number) {
  return apiFetch<CommunityPost>(`/community/posts/${postId}`);
}

export async function likePost(postId: number) {
  return apiFetch<CommunityPost>(`/community/posts/${postId}/like`, {
    method: 'POST',
  });
}

export async function getComments(postId: number) {
  return apiFetch<CommunityComment[]>(`/community/posts/${postId}/comments`);
}

export async function createComment(
  postId: number,
  author: string,
  content: string
) {
  return apiFetch<CommunityComment>(`/community/posts/${postId}/comments`, {
    method: 'POST',
    body: { author, content },
  });
}

export async function getTrending() {
  return apiFetch<CommunityPost[]>('/community/trending');
}
