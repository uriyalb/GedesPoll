export interface Video {
  /** Stable id. Never changes after creation, also not on reorder or edit. */
  id: string;
  /** Link to the video's page at the archive. Never used as an iframe src. */
  pageUrl: string;
  title: string;
  description: string;
  year?: string;
  credit?: string;
  /** Official embed URL supplied by the archive. Not the page link. */
  embedUrl?: string;
  /** Poster image, only if it is cleared for use. */
  posterUrl?: string;
}

export type VideoInput = Omit<Video, 'id'>;
