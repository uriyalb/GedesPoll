import { describe, expect, it } from 'vitest';
import { frameModeFor, initialEmbedState, reduceEmbed, type EmbedAction, type EmbedState } from '../src/feed/embedState';
import type { Video } from '../src/types';

const v = (id: string, embed = true): Video => ({
  id,
  pageUrl: `https://example.org/${id}/`,
  title: id,
  description: '',
  ...(embed ? { embedUrl: `https://example.org/${id}/?mode=iframe` } : {}),
});

const run = (videos: Video[], flag: boolean, actions: EmbedAction[], start = initialEmbedState()) =>
  actions.reduce<EmbedState>((s, a) => reduceEmbed(s, a, videos, flag), start);

const frames = (s: EmbedState, videos: Video[]) =>
  videos.filter((x) => frameModeFor(s, x.id) !== 'none').map((x) => x.id);

describe('embed state', () => {
  const all = [v('a'), v('b'), v('c'), v('d')];

  it('mounts no iframe before the user taps', () => {
    for (const flag of [false, true]) {
      const s = run(all, flag, [{ type: 'activate', index: 1 }, { type: 'activate', index: 2 }]);
      expect(frames(s, all)).toEqual([]);
      expect(s.embedMode).toBe(false);
    }
  });

  it('flag off: only the tapped active card has an iframe, and leaving removes it', () => {
    let s = run(all, false, [{ type: 'reveal' }]);
    expect(frames(s, all)).toEqual(['a']);
    expect(frameModeFor(s, 'a')).toBe('visible');
    s = reduceEmbed(s, { type: 'activate', index: 1 }, all, false);
    expect(frames(s, all)).toEqual([]);
  });

  it('flag on: preloads exactly the next card, hidden, after the tap', () => {
    const s = run(all, true, [{ type: 'reveal' }]);
    expect(frames(s, all)).toEqual(['a', 'b']);
    expect(frameModeFor(s, 'b')).toBe('hidden');
  });

  it('flag on: the preloaded iframe is kept when its card becomes active, hidden until tap', () => {
    let s = run(all, true, [{ type: 'reveal' }, { type: 'activate', index: 1 }]);
    expect(s.activeFrameId).toBe('b');
    expect(frameModeFor(s, 'b')).toBe('hidden');
    expect(frameModeFor(s, 'a')).toBe('none'); // left card: iframe removed
    expect(frames(s, all)).toEqual(['b', 'c']);
    s = reduceEmbed(s, { type: 'reveal' }, all, true);
    expect(frameModeFor(s, 'b')).toBe('visible');
  });

  it('does not preload when the next card has no official embed URL', () => {
    const videos = [v('a'), v('b', false), v('c')];
    const s = run(videos, true, [{ type: 'reveal' }]);
    expect(frames(s, videos)).toEqual(['a']);
  });

  it('does not preload when scrolling backward, and drops a stale preload', () => {
    let s = run(all, true, [{ type: 'reveal' }, { type: 'activate', index: 1 }]);
    expect(s.preloadFrameId).toBe('c');
    s = reduceEmbed(s, { type: 'activate', index: 0 }, all, true);
    expect(frames(s, all)).toEqual([]);
  });

  it('drops a preloaded iframe that no longer belongs to the next card (jump)', () => {
    const s = run(all, true, [{ type: 'reveal' }, { type: 'activate', index: 3 }]);
    expect(frameModeFor(s, 'b')).toBe('none');
    expect(frames(s, all)).toEqual([]);
  });

  it('never has more than two iframes, on any path', () => {
    const many = Array.from({ length: 8 }, (_, i) => v(`v${i}`, i % 3 !== 2));
    let s = initialEmbedState();
    const seq = [0, 1, 2, 3, 2, 5, 6, 7, 0, 1, 4, 3];
    for (const index of seq) {
      s = reduceEmbed(s, { type: 'activate', index }, many, true);
      s = reduceEmbed(s, { type: 'reveal' }, many, true);
      expect(frames(s, many).length).toBeLessThanOrEqual(2);
      expect(frames(s, many).filter((id) => frameModeFor(s, id) === 'visible').length).toBeLessThanOrEqual(1);
    }
  });

  it('close removes the active iframe', () => {
    const s = run(all, false, [{ type: 'reveal' }, { type: 'close' }]);
    expect(frames(s, all)).toEqual([]);
  });

  it('reveal does nothing on a card without an embed URL', () => {
    const videos = [v('a', false), v('b')];
    const s = run(videos, true, [{ type: 'reveal' }]);
    expect(s.embedMode).toBe(false);
    expect(frames(s, videos)).toEqual([]);
  });
});
