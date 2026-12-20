import { ManageVideos } from './ManageVideos';

/** The control page (/manage/): videos and settings. The viewer is at "../". */
export function ManageApp() {
  return (
    <div className="app">
      <main className="screen">
        <ManageVideos viewerHref="../" />
      </main>
    </div>
  );
}
