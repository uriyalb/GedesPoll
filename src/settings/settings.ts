export interface Settings {
  /** Show the embedded player on every card that has one, without a tap. */
  autoOpen: boolean;
  /** Zoom the frame so a 16:9 picture fills the card (sides are cut off). */
  fill: boolean;
  /** Extra zoom on top of "fill". 1 = exactly fills the height. */
  zoom: number;
  /** Shift of the zoomed frame, in % of its size. Lets you aim at the video. */
  offsetX: number;
  offsetY: number;
  /** How many upcoming cards get their embedded player loaded in advance. */
  preloadCount: number;
  /** Name of the URL parameter used to pass a video's start time, e.g. "t". */
  startParam: string;
}

export const DEFAULT_SETTINGS: Settings = {
  autoOpen: true,
  fill: true,
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  preloadCount: 2,
  startParam: 't',
};

export const MAX_PRELOAD = 3;
export const MAX_ZOOM = 5;

const clamp = (n: unknown, min: number, max: number, fallback: number) =>
  typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;

/** Accept anything that was stored and return valid settings. */
export function normalizeSettings(raw: unknown): Settings {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  return {
    autoOpen: typeof o.autoOpen === 'boolean' ? o.autoOpen : d.autoOpen,
    fill: typeof o.fill === 'boolean' ? o.fill : d.fill,
    zoom: clamp(o.zoom, 1, MAX_ZOOM, d.zoom),
    offsetX: clamp(o.offsetX, -50, 50, d.offsetX),
    offsetY: clamp(o.offsetY, -50, 50, d.offsetY),
    preloadCount: Math.round(clamp(o.preloadCount, 0, MAX_PRELOAD, d.preloadCount)),
    startParam: typeof o.startParam === 'string' ? o.startParam.trim().replace(/[^\w-]/g, '') : d.startParam,
  };
}
