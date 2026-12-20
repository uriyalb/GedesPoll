import seed from '../data/seedVideos.json';
import type { Video } from '../types';
import { createLocalStorageStore } from './localStorageStore';
import type { VideoStore } from './videoStore';

/**
 * SWAP POINT: replace this one line to move from localStorage to an API or a DB.
 * Nothing else in the app touches localStorage.
 */
export const videoStore: VideoStore = createLocalStorageStore(window.localStorage, seed as Video[]);
