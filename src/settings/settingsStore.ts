import { useSyncExternalStore } from 'react';
import { DEFAULT_SETTINGS, normalizeSettings, type Settings } from './settings';

export const SETTINGS_KEY = 'gedespoll.settings.v1';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface SettingsStore {
  get(): Settings;
  set(patch: Partial<Settings>): void;
  reset(): void;
  subscribe(listener: () => void): () => void;
}

/** Same idea as the video store: the only place that touches localStorage for settings. */
export function createSettingsStore(storage: StorageLike): SettingsStore {
  const listeners = new Set<() => void>();
  let cache: Settings | null = null;

  const read = (): Settings => {
    try {
      const raw = storage.getItem(SETTINGS_KEY);
      if (raw) return normalizeSettings(JSON.parse(raw));
    } catch {
      // corrupt or blocked: defaults
    }
    return DEFAULT_SETTINGS;
  };
  const emit = () => listeners.forEach((l) => l());

  // Changes made on the manage page in another tab reach the viewer live.
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === null || e.key === SETTINGS_KEY) {
        cache = null;
        emit();
      }
    });
  }

  return {
    get() {
      if (!cache) cache = read();
      return cache;
    },
    set(patch) {
      cache = normalizeSettings({ ...this.get(), ...patch });
      try {
        storage.setItem(SETTINGS_KEY, JSON.stringify(cache));
      } catch {
        // keep working in memory
      }
      emit();
    },
    reset() {
      try {
        storage.removeItem(SETTINGS_KEY);
      } catch {
        // ignore
      }
      cache = DEFAULT_SETTINGS;
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

let singleton: SettingsStore | null = null;
const store = () => (singleton ??= createSettingsStore(window.localStorage));

export function useSettings() {
  const s = store();
  const settings = useSyncExternalStore(s.subscribe, () => s.get());
  return { settings, setSettings: (patch: Partial<Settings>) => s.set(patch), resetSettings: () => s.reset() };
}
