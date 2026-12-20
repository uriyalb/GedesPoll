import { describe, expect, it } from 'vitest';
import { embedSrc, mountedFrameIds } from '../src/feed/embedState';
import { DEFAULT_SETTINGS, normalizeSettings } from '../src/settings/settings';
import { createSettingsStore, SETTINGS_KEY } from '../src/settings/settingsStore';
import type { Video } from '../src/types';

const v = (id: string, embed = true): Video => ({
  id,
  pageUrl: `https://example.org/${id}/`,
  title: id,
  description: '',
  ...(embed ? { embedUrl: `https://example.org/${id}/?mode=iframe` } : {}),
});
const ids = (s: Set<string>) => [...s];

describe('which iframes exist', () => {
  const all = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => v(id));

  it('none while embed mode is off', () => {
    expect(ids(mountedFrameIds(all, 2, false, 3))).toEqual([]);
  });

  it('active card plus the next N', () => {
    expect(ids(mountedFrameIds(all, 0, true, 0))).toEqual(['a']);
    expect(ids(mountedFrameIds(all, 0, true, 2))).toEqual(['a', 'b', 'c']);
    expect(ids(mountedFrameIds(all, 1, true, 3))).toEqual(['b', 'c', 'd', 'e']);
  });

  it('leaving a card drops its iframe; still-needed ones keep their id', () => {
    const before = mountedFrameIds(all, 0, true, 2);
    const after = mountedFrameIds(all, 1, true, 2);
    expect(after.has('a')).toBe(false);
    expect(ids(after).filter((id) => before.has(id))).toEqual(['b', 'c']);
  });

  it('skips cards without an official embed URL and stops at the end', () => {
    const mixed = [v('a'), v('b', false), v('c'), v('d', false)];
    expect(ids(mountedFrameIds(mixed, 0, true, 3))).toEqual(['a', 'c']);
    expect(ids(mountedFrameIds(mixed, 3, true, 3))).toEqual([]);
    expect(ids(mountedFrameIds([], 0, true, 3))).toEqual([]);
  });

  it('never exceeds 1 + preloadCount', () => {
    for (let n = 0; n <= 3; n++)
      for (let i = 0; i < all.length; i++) expect(mountedFrameIds(all, i, true, n).size).toBeLessThanOrEqual(1 + n);
  });
});

describe('embed address', () => {
  it('is the official URL untouched when no start time is set', () => {
    expect(embedSrc(v('a'), 't')).toBe('https://example.org/a/?mode=iframe');
    expect(embedSrc({ ...v('a'), startSeconds: 60 }, '')).toBe('https://example.org/a/?mode=iframe');
    expect(embedSrc(v('a', false), 't')).toBeUndefined();
  });
  it('adds the start time as a URL parameter', () => {
    expect(embedSrc({ ...v('a'), startSeconds: 60 }, 't')).toBe('https://example.org/a/?mode=iframe&t=60');
    expect(embedSrc({ ...v('a'), startSeconds: 90.7 }, 'start')).toBe('https://example.org/a/?mode=iframe&start=90');
  });
});

describe('settings', () => {
  it('defaults: auto-open, fill, preload 2', () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS).toMatchObject({ autoOpen: true, fill: true, zoom: 1, preloadCount: 2 });
  });
  it('clamps bad values', () => {
    expect(normalizeSettings({ zoom: 99, offsetX: -500, preloadCount: 9, startParam: 't=<x>', autoOpen: 'yes' })).toMatchObject({
      zoom: 5,
      offsetX: -50,
      preloadCount: 3,
      startParam: 'tx',
      autoOpen: true,
    });
  });
  it('persists across a "refresh" and survives corrupt data', () => {
    const data = new Map<string, string>();
    const storage = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, val: string) => void data.set(k, val),
      removeItem: (k: string) => void data.delete(k),
    };
    createSettingsStore(storage).set({ zoom: 2.5, preloadCount: 3 });
    expect(createSettingsStore(storage).get()).toMatchObject({ zoom: 2.5, preloadCount: 3, autoOpen: true });
    data.set(SETTINGS_KEY, '{bad');
    expect(createSettingsStore(storage).get()).toEqual(DEFAULT_SETTINGS);
  });
});
