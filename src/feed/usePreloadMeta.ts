import { useEffect } from 'react';
import type { Video } from '../types';

export const PRELOAD_AHEAD = 2;

/**
 * Warm up the next two cards. Their titles and descriptions are already in
 * memory; this fetches their (cleared-for-use) poster images.
 */
export function usePreloadMeta(videos: Video[], activeIndex: number) {
  useEffect(() => {
    for (let i = 1; i <= PRELOAD_AHEAD; i++) {
      const poster = videos[activeIndex + i]?.posterUrl;
      if (poster) new Image().src = poster;
    }
  }, [videos, activeIndex]);
}
