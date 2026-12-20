import { useEffect } from 'react';
import type { Video } from '../types';
import type { Direction } from './embedState';

export const PRELOAD_AHEAD = 2;

/**
 * When moving forward, warm up the next two cards. Their titles and descriptions
 * are already in memory; this fetches their (cleared-for-use) poster images.
 */
export function usePreloadMeta(videos: Video[], activeIndex: number, direction: Direction) {
  useEffect(() => {
    if (direction !== 'forward') return;
    for (let i = 1; i <= PRELOAD_AHEAD; i++) {
      const poster = videos[activeIndex + i]?.posterUrl;
      if (poster) new Image().src = poster;
    }
  }, [videos, activeIndex, direction]);
}
