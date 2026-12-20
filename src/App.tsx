import { useCallback, useEffect, useState } from 'react';
import { Feed } from './feed/Feed';
import { ManageVideos } from './manage/ManageVideos';
import { useVideos } from './storage/useVideos';

type Screen = 'feed' | 'manage';

const screenFromHash = (): Screen => (window.location.hash === '#/manage' ? 'manage' : 'feed');

export function App() {
  const { videos } = useVideos();
  const [screen, setScreen] = useState<Screen>(screenFromHash);
  // Session-only: set by the user's first tap on "show embedded player".
  const [embedMode, setEmbedMode] = useState(false);
  const enableEmbedMode = useCallback(() => setEmbedMode(true), []);

  useEffect(() => {
    const onHash = () => setScreen(screenFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (next: Screen) => {
    window.location.hash = next === 'manage' ? '#/manage' : '#/';
  };

  return (
    <div className="app">
      <main className="screen">
        {/* The feed unmounts on the manage screen, which also removes its iframes. */}
        {screen === 'feed' ? (
          <Feed
            videos={videos}
            embedMode={embedMode}
            onEmbedModeEnabled={enableEmbedMode}
            onManage={() => go('manage')}
          />
        ) : (
          <ManageVideos />
        )}
      </main>
      <nav className="tabbar" aria-label="ניווט ראשי">
        <button type="button" aria-current={screen === 'feed' ? 'page' : undefined} onClick={() => go('feed')}>
          פיד
        </button>
        <button type="button" aria-current={screen === 'manage' ? 'page' : undefined} onClick={() => go('manage')}>
          ניהול סרטונים
        </button>
      </nav>
    </div>
  );
}
