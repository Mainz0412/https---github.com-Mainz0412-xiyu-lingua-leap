import { CultureCourse } from '../types';
import { apiFetch } from './base';

export const getCultureCourses = () =>
  apiFetch<CultureCourse[]>('/culture-courses');

export const getCultureCourseDetails = (courseId: number) =>
  apiFetch<CultureCourse>(`/culture-courses/${courseId}`);

export const getCourseVideo = (courseId: number) =>
  apiFetch<{
    videoUrl: string;
    subtitles?: { text: string; startTime: number; endTime: number }[];
    transcript?: string;
    relatedResources?: { title: string; url: string; type: string }[];
  }>(`/culture_courses/${courseId}/video`);
