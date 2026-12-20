import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Settings } from '../settings/settings';
import type { Video } from '../types';
import { FeedCard } from './FeedCard';
import { embedSrc, mountedFrameIds } from './embedState';
import { PRELOAD_AHEAD, usePreloadMeta } from './usePreloadMeta';

interface Props {
  videos: Video[];
  settings: Settings;
  manageHref: string;
}

export function Feed({ videos, settings, manageHref }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  // Only used when auto-open is off: the user's tap turns embed mode on for the session.
  const [tapped, setTapped] = useState(false);
  const embedMode = settings.autoOpen || tapped;

  // Detect the active card: the one that fills most of the scroll container.
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            setActiveIndex(Number((entry.target as HTMLElement).dataset.index));
          }
        }
      },
      { root, threshold: 0.6 },
    );
    root.querySelectorAll('.card').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [videos]);

  const active = Math.min(activeIndex, Math.max(0, videos.length - 1));
  usePreloadMeta(videos, active);

  const mounted = useMemo(
    () => mountedFrameIds(videos, active, embedMode, settings.preloadCount),
    [videos, active, embedMode, settings.preloadCount],
  );

  if (videos.length === 0) {
    return (
      <div className="feed-empty">
        <p>אין עדיין סרטונים בפיד.</p>
        <a className="btn btn--primary" href={manageHref}>
          הוספת סרטון
        </a>
      </div>
    );
  }

  const frameVars = {
    '--zoom': settings.zoom,
    '--ox': `${settings.offsetX}%`,
    '--oy': `${settings.offsetY}%`,
  } as CSSProperties;

  return (
    <div className={settings.fill ? 'feed feed--fill' : 'feed'} ref={containerRef} style={frameVars}>
      {videos.map((video, index) => (
        <FeedCard
          key={video.id}
          video={video}
          index={index}
          isActive={index === active}
          frameSrc={mounted.has(video.id) ? embedSrc(video, settings.startParam) : undefined}
          showPoster={index >= active - 1 && index <= active + PRELOAD_AHEAD}
          canReveal={!embedMode}
          onReveal={() => setTapped(true)}
        />
      ))}
    </div>
  );
}
