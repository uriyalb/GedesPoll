import type { Video } from '../types';

/**
 * Pure rules for which iframes may exist. No DOM here, so it is easy to test.
 *
 * Invariants:
 *  - at most one iframe for the active card + one preloaded for the next card;
 *  - no iframe at all before the user tapped "show embedded player";
 *  - preloading only with the feature flag, after that tap, when moving forward,
 *    and only if the next card has an official embed URL;
 *  - a preloaded iframe that becomes active is kept (same element), hidden until tap;
 *  - leaving a card drops its iframe, so the player resets.
 */
export type Direction = 'forward' | 'backward';
export type FrameMode = 'none' | 'hidden' | 'visible';

export interface EmbedState {
  activeIndex: number;
  direction: Direction;
  /** Turned on by the user's first tap on "show embedded player". */
  embedMode: boolean;
  /** Video id that owns the active card's iframe, if one is mounted. */
  activeFrameId: string | null;
  /** The active card's iframe was revealed by a tap on this card. */
  revealed: boolean;
  /** Video id that owns the hidden, preloaded iframe of the next card. */
  preloadFrameId: string | null;
}

export type EmbedAction =
  | { type: 'activate'; index: number }
  | { type: 'reveal' }
  | { type: 'close' };

export function initialEmbedState(embedMode = false): EmbedState {
  return {
    activeIndex: 0,
    direction: 'forward',
    embedMode,
    activeFrameId: null,
    revealed: false,
    preloadFrameId: null,
  };
}

function preloadTarget(
  videos: Video[],
  activeIndex: number,
  direction: Direction,
  embedMode: boolean,
  flag: boolean,
): string | null {
  if (!flag || !embedMode || direction !== 'forward') return null;
  const next = videos[activeIndex + 1];
  return next?.embedUrl ? next.id : null;
}

export function reduceEmbed(
  state: EmbedState,
  action: EmbedAction,
  videos: Video[],
  flag: boolean,
): EmbedState {
  switch (action.type) {
    case 'activate': {
      const index = action.index;
      if (index === state.activeIndex || index < 0 || index >= videos.length) return state;
      const direction: Direction = index > state.activeIndex ? 'forward' : 'backward';
      const active = videos[index];
      // Keep the iframe only if it was preloaded for exactly this card.
      const carried = state.preloadFrameId === active.id && !!active.embedUrl;
      return {
        ...state,
        activeIndex: index,
        direction,
        activeFrameId: carried ? active.id : null,
        revealed: false,
        preloadFrameId: preloadTarget(videos, index, direction, state.embedMode, flag),
      };
    }
    case 'reveal': {
      const active = videos[state.activeIndex];
      if (!active?.embedUrl) return state;
      return {
        ...state,
        embedMode: true,
        activeFrameId: active.id,
        revealed: true,
        preloadFrameId: preloadTarget(videos, state.activeIndex, state.direction, true, flag),
      };
    }
    case 'close':
      return { ...state, activeFrameId: null, revealed: false };
  }
}

export function frameModeFor(state: EmbedState, videoId: string): FrameMode {
  if (state.activeFrameId === videoId) return state.revealed ? 'visible' : 'hidden';
  if (state.preloadFrameId === videoId) return 'hidden';
  return 'none';
}
