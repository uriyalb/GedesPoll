import { ArchivePlayer } from '../player/ArchivePlayer';
import type { Video } from '../types';

interface Props {
  video: Video;
  index: number;
  isActive: boolean;
  /** Final iframe address when this card's player is mounted, otherwise undefined. */
  frameSrc: string | undefined;
  /** Render the poster <img> only for cards near the active one. */
  showPoster: boolean;
  /** Offer the "show embedded player" button (only when auto-open is off). */
  canReveal: boolean;
  onReveal: () => void;
}

export function FeedCard({ video, index, isActive, frameSrc, showPoster, canReveal, onReveal }: Props) {
  const meta = [video.year, video.credit].filter(Boolean).join(' · ');

  return (
    <section
      className={frameSrc ? 'card card--player' : 'card'}
      data-index={index}
      data-video-id={video.id}
      aria-label={video.title}
    >
      <div className="card-media">
        {showPoster && video.posterUrl && !frameSrc ? (
          <img className="poster" src={video.posterUrl} alt="" />
        ) : null}
        {frameSrc ? <ArchivePlayer src={frameSrc} title={video.title} /> : null}
      </div>

      {/* Overlay at the bottom of the video area; becomes a strip below the
          frame while the player is shown, so it never covers player controls. */}
      <div className="caption">
        <div className="caption-text">
          <h2 className="caption-title">{video.title}</h2>
          {video.description ? <p className="caption-desc">{video.description}</p> : null}
          {meta ? <p className="caption-meta">{meta}</p> : null}
        </div>
        <div className="caption-actions">
          <a className="btn btn--primary" href={video.pageUrl} target="_blank" rel="noopener noreferrer">
            צפייה בארכיון
          </a>
          {canReveal && video.embedUrl && !frameSrc ? (
            <button className="btn" type="button" onClick={onReveal} disabled={!isActive}>
              הצגת נגן מוטמע
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
