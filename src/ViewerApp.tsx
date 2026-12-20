import { Feed } from './feed/Feed';
import { useSettings } from './settings/settingsStore';
import { useVideos } from './storage/useVideos';

const MANAGE_HREF = './manage/';

/** The viewing page: only the feed. Videos and settings are controlled from /manage/. */
export function ViewerApp() {
  const { videos } = useVideos();
  const { settings } = useSettings();
  return (
    <div className="app">
      <main className="screen">
        <Feed videos={videos} settings={settings} manageHref={MANAGE_HREF} />
        <a className="settings-link" href={MANAGE_HREF} aria-label="ניהול והגדרות">
          ⚙
        </a>
      </main>
    </div>
  );
}
