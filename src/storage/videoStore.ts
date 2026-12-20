import type { Video } from '../types';

/**
 * The only contract the screens know about.
 * To move to an API or a database, write another implementation of this
 * interface and export it from ./index.ts. (For a remote backend you would
 * make list/save async, or keep this sync cache and sync it in the background.)
 */
export interface VideoStore {
  list(): Video[];
  save(videos: Video[]): void;
  reset(): void;
  subscribe(listener: () => void): () => void;
}
