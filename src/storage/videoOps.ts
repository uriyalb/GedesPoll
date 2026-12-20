import type { Video, VideoInput } from '../types';

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function addVideo(videos: Video[], input: VideoInput, id = newId()): Video[] {
  return [...videos, { ...input, id }];
}

export function updateVideo(videos: Video[], id: string, input: VideoInput): Video[] {
  return videos.map((v) => (v.id === id ? { ...input, id } : v));
}

export function removeVideo(videos: Video[], id: string): Video[] {
  return videos.filter((v) => v.id !== id);
}

/** Move one step: delta -1 = earlier in the feed, +1 = later. */
export function moveVideo(videos: Video[], id: string, delta: -1 | 1): Video[] {
  const from = videos.findIndex((v) => v.id === id);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= videos.length) return videos;
  const next = [...videos];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}
