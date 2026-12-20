import { useEffect, useReducer, useRef } from 'react';
import { FEATURES } from '../config';
import type { Video } from '../types';
import { FeedCard } from './FeedCard';
import { frameModeFor, initialEmbedState, reduceEmbed, type EmbedAction, type EmbedState } from './embedState';
import { PRELOAD_AHEAD, usePreloadMeta } from './usePreloadMeta';

interface Props {
  videos: Video[];
  /** Embed mode already enabled earlier in this session. */
  embedMode: boolean;
  onEmbedModeEnabled: () => void;
  onManage: () => void;
}

export function Feed({ videos, embedMode, onEmbedModeEnabled, onManage }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [state, dispatch] = useReducer(
    (s: EmbedState, a: EmbedAction) => reduceEmbed(s, a, videos, FEATURES.preloadNextEmbed),
    embedMode,
    initialEmbedState,
  );

  // Detect the active card: the one that fills most of the scroll container.
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const index = Number((entry.target as HTMLElement).dataset.index);
            dispatch({ type: 'activate', index });
          }
        }
      },
      { root, threshold: 0.6 },
    );
    root.querySelectorAll('.card').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [videos]);

  useEffect(() => {
    if (state.embedMode) onEmbedModeEnabled();
  }, [state.embedMode, onEmbedModeEnabled]);

  usePreloadMeta(videos, state.activeIndex, state.direction);

  if (videos.length === 0) {
    return (
      <div className="feed-empty">
        <p>אין עדיין סרטונים בפיד.</p>
        <button className="btn btn--primary" type="button" onClick={onManage}>
          הוספת סרטון
        </button>
      </div>
    );
  }

  return (
    <div className="feed" ref={containerRef}>
      {videos.map((video, index) => (
        <FeedCard
          key={video.id}
          video={video}
          index={index}
          isActive={index === state.activeIndex}
          frame={frameModeFor(state, video.id)}
          showPoster={index >= state.activeIndex - 1 && index <= state.activeIndex + PRELOAD_AHEAD}
          onReveal={() => dispatch({ type: 'reveal' })}
          onClose={() => dispatch({ type: 'close' })}
        />
      ))}
    </div>
  );
}
