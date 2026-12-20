import type { Video } from '../types';

/**
 * Pure rules for which iframes may exist. No DOM here, so it is easy to test.
 *
 *  - no iframe unless embed mode is on (on by default via settings, or by a tap);
 *  - the active card, plus up to `preloadCount` cards after it, get an iframe,
 *    each only if it has an official embed URL;
 *  - every other card has none, so leaving a card removes its iframe and the
 *    player resets, and iframes cannot pile up: at most 1 + preloadCount.
 *
 * "Preloaded" = the browser started loading the embed page. It does not mean
 * the video is buffered or will start instantly.
 */
export function mountedFrameIds(
  videos: Video[],
  activeIndex: number,
  embedMode: boolean,
  preloadCount: number,
): Set<string> {
  const ids = new Set<string>();
  if (!embedMode) return ids;
  const last = Math.min(videos.length - 1, activeIndex + Math.max(0, preloadCount));
  for (let i = Math.max(0, activeIndex); i <= last; i++) {
    if (videos[i].embedUrl) ids.add(videos[i].id);
  }
  return ids;
}

/**
 * The iframe address for a video: the official embed URL, plus the start time
 * as a URL parameter when one was set. Nothing else is changed.
 */
export function embedSrc(video: Video, startParam: string): string | undefined {
  if (!video.embedUrl) return undefined;
  if (!video.startSeconds || video.startSeconds <= 0 || !startParam) return video.embedUrl;
  try {
    const url = new URL(video.embedUrl);
    url.searchParams.set(startParam, String(Math.floor(video.startSeconds)));
    return url.toString();
  } catch {
    return video.embedUrl;
  }
}
