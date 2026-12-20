import { useMemo, useSyncExternalStore } from 'react';
import type { VideoInput } from '../types';
import { videoStore } from './index';
import { addVideo, moveVideo, removeVideo, updateVideo } from './videoOps';

/** Screens read and change videos only through this hook. */
export function useVideos() {
  const videos = useSyncExternalStore(videoStore.subscribe, videoStore.list);
  const actions = useMemo(
    () => ({
      add: (input: VideoInput) => videoStore.save(addVideo(videoStore.list(), input)),
      update: (id: string, input: VideoInput) =>
        videoStore.save(updateVideo(videoStore.list(), id, input)),
      remove: (id: string) => videoStore.save(removeVideo(videoStore.list(), id)),
      move: (id: string, delta: -1 | 1) => videoStore.save(moveVideo(videoStore.list(), id, delta)),
      reset: () => videoStore.reset(),
    }),
    [],
  );
  return { videos, ...actions };
}
