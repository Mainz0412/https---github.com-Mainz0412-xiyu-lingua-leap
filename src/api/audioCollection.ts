import { apiFetch } from './base';

export interface AudioCollectionUploadResponse {
  duplicateByHash: boolean;
  duplicateNameDetected: boolean;
  storedFileName: string;
  storedPath: string;
  uploadedAt: string;
  message: string;
}

export async function uploadAudioCollection(
  audioBlob: Blob,
  payload: { language: string; spokenText: string }
) {
  const formData = new FormData();
  const mimeTypeMainPart = audioBlob.type.split(';')[0];
  const fileExtension = mimeTypeMainPart.split('/')[1] || 'webm';

  formData.append('audio', audioBlob, `collection-${Date.now()}.${fileExtension}`);
  formData.append('language', payload.language.trim());
  formData.append('spokenText', payload.spokenText.trim());

  return apiFetch<AudioCollectionUploadResponse>('/audio-collection/upload', {
    method: 'POST',
    body: formData,
  });
}
