import type { Video } from '../types';
import type { VideoStore } from './videoStore';

export const STORAGE_KEY = 'gedespoll.videos.v1';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function isVideo(v: unknown): v is Video {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    typeof o.pageUrl === 'string' &&
    typeof o.title === 'string' &&
    typeof o.description === 'string'
  );
}

export function createLocalStorageStore(storage: StorageLike, seed: Video[]): VideoStore {
  const listeners = new Set<() => void>();
  let cache: Video[] | null = null;

  function read(): Video[] {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.every(isVideo)) return parsed;
      }
    } catch {
      // Unreadable or corrupt data: fall back to the seed.
    }
    return seed;
  }

  function emit() {
    listeners.forEach((l) => l());
  }

  // Edits made in another tab.
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === null || e.key === STORAGE_KEY) {
        cache = null;
        emit();
      }
    });
  }

  return {
    list() {
      if (!cache) cache = read();
      return cache;
    },
    save(videos) {
      cache = videos;
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(videos));
      } catch {
        // Storage full or blocked (e.g. private mode): keep working in memory.
      }
      emit();
    },
    reset() {
      try {
        storage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      cache = seed;
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
