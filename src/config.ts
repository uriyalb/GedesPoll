export const FEATURES = {
  /**
   * Load ONE hidden iframe for the next card, ahead of time.
   * Off by default. Turn on at build/dev time with VITE_PRELOAD_NEXT_EMBED=true.
   * Even when on, nothing is preloaded until the user enabled embed mode with a tap,
   * and only if the next card has an official embed URL.
   * "Preloaded" = the browser started loading the embed page. It does not mean
   * the video is buffered or will start instantly.
   */
  preloadNextEmbed: import.meta.env.VITE_PRELOAD_NEXT_EMBED === 'true',
};
