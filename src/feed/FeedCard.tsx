import { ArchivePlayer } from '../player/ArchivePlayer';
import type { Video } from '../types';
import type { FrameMode } from './embedState';

interface Props {
  video: Video;
  index: number;
  isActive: boolean;
  frame: FrameMode;
  /** Render the poster <img> only for cards near the active one. */
  showPoster: boolean;
  onReveal: () => void;
  onClose: () => void;
}

export function FeedCard({ video, index, isActive, frame, showPoster, onReveal, onClose }: Props) {
  const playerVisible = frame === 'visible';
  const meta = [video.year, video.credit].filter(Boolean).join(' · ');

  return (
    <section
      className={playerVisible ? 'card card--player' : 'card'}
      data-index={index}
      data-video-id={video.id}
      aria-label={video.title}
    >
      <div className="card-media">
        {showPoster && video.posterUrl ? (
          <img className="poster" src={video.posterUrl} alt="" />
        ) : null}
        {frame !== 'none' && video.embedUrl ? (
          <ArchivePlayer src={video.embedUrl} title={video.title} visible={playerVisible} />
        ) : null}
      </div>

      {/* Overlay at the bottom of the video area; becomes a strip below the
          frame while the player is shown, so it never covers player controls. */}
      <div className="caption">
        <h2 className="caption-title">{video.title}</h2>
        {video.description ? <p className="caption-desc">{video.description}</p> : null}
        {meta ? <p className="caption-meta">{meta}</p> : null}
        <div className="caption-actions">
          <a className="btn btn--primary" href={video.pageUrl} target="_blank" rel="noopener noreferrer">
            צפייה בארכיון
          </a>
          {video.embedUrl && !playerVisible ? (
            <button className="btn" type="button" onClick={onReveal} disabled={!isActive}>
              הצגת נגן מוטמע
            </button>
          ) : null}
          {playerVisible ? (
            <button className="btn" type="button" onClick={onClose}>
              סגירת הנגן
            </button>
          ) : null}
        </div>
        {playerVisible ? (
          <p className="caption-hint">
            ההפעלה נעשית בלחיצה על Play בתוך הנגן. אם הנגן לא מוצג כראוי, אפשר לצפות בארכיון.
          </p>
        ) : null}
      </div>
    </section>
  );
}
