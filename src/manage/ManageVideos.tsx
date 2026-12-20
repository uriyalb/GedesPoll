import { useState } from 'react';
import { useVideos } from '../storage/useVideos';
import { SettingsPanel } from './SettingsPanel';
import { VideoForm } from './VideoForm';
import { formatTime } from './validate';

type Editing = { mode: 'none' } | { mode: 'add' } | { mode: 'edit'; id: string };

export function ManageVideos({ viewerHref }: { viewerHref: string }) {
  const { videos, add, update, remove, move, reset } = useVideos();
  const [editing, setEditing] = useState<Editing>({ mode: 'none' });

  if (editing.mode === 'add') {
    return (
      <div className="manage">
        <VideoForm
          onSubmit={(input) => {
            add(input);
            setEditing({ mode: 'none' });
          }}
          onCancel={() => setEditing({ mode: 'none' })}
        />
      </div>
    );
  }

  if (editing.mode === 'edit') {
    const video = videos.find((v) => v.id === editing.id);
    if (video) {
      return (
        <div className="manage">
          <VideoForm
            key={video.id}
            initial={video}
            onSubmit={(input) => {
              update(video.id, input);
              setEditing({ mode: 'none' });
            }}
            onCancel={() => setEditing({ mode: 'none' })}
          />
        </div>
      );
    }
  }

  return (
    <div className="manage">
      <header className="manage-header">
        <h1>ניהול סרטונים</h1>
        <a className="btn btn--small" href={viewerHref}>
          לצפייה בפיד
        </a>
      </header>
      <p className="manage-note">
        הסרטונים נוספים ידנית מקישורים לדפי הארכיון. השינויים נשמרים במכשיר הזה ומופיעים בפיד מיד.
      </p>

      <button className="btn btn--primary manage-add" type="button" onClick={() => setEditing({ mode: 'add' })}>
        הוספת סרטון
      </button>

      {videos.length === 0 ? <p className="manage-empty">אין סרטונים. הוסיפו את הראשון.</p> : null}

      <ol className="video-list">
        {videos.map((v, i) => (
          <li className="video-item" key={v.id} data-video-id={v.id}>
            <div className="video-item-text">
              <strong>{v.title}</strong>
              <span className="video-item-meta">
                {[v.year, v.credit, v.startSeconds ? `התחלה ב־${formatTime(v.startSeconds)}` : '']
                  .filter(Boolean)
                  .join(' · ') || 'בלי שנה וקרדיט'}
              </span>
              <span className="video-item-tags">
                <span className={v.embedUrl ? 'tag tag--on' : 'tag'}>
                  {v.embedUrl ? 'יש הטמעה רשמית' : 'בלי הטמעה'}
                </span>
                <span className={v.posterUrl ? 'tag tag--on' : 'tag'}>
                  {v.posterUrl ? 'יש פוסטר' : 'בלי פוסטר'}
                </span>
              </span>
            </div>
            <div className="video-item-actions">
              <button
                className="icon-btn"
                type="button"
                aria-label={`הזזת "${v.title}" למעלה`}
                disabled={i === 0}
                onClick={() => move(v.id, -1)}
              >
                ▲
              </button>
              <button
                className="icon-btn"
                type="button"
                aria-label={`הזזת "${v.title}" למטה`}
                disabled={i === videos.length - 1}
                onClick={() => move(v.id, 1)}
              >
                ▼
              </button>
              <button className="btn btn--small" type="button" onClick={() => setEditing({ mode: 'edit', id: v.id })}>
                עריכה
              </button>
              <button
                className="btn btn--small btn--danger"
                type="button"
                onClick={() => {
                  if (window.confirm(`למחוק את "${v.title}"?`)) remove(v.id);
                }}
              >
                מחיקה
              </button>
            </div>
          </li>
        ))}
      </ol>

      <button
        className="btn btn--small manage-reset"
        type="button"
        onClick={() => {
          if (window.confirm('לאפס לנתוני הדוגמה? כל השינויים יימחקו.')) reset();
        }}
      >
        איפוס לנתוני הדוגמה
      </button>

      <SettingsPanel />
    </div>
  );
}
