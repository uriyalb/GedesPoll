# GedesPoll – archive video feed (prototype)

A mobile-first, Hebrew RTL, TikTok-style vertical feed of archive videos, built with
React + TypeScript + Vite. No backend: videos are added by hand from archive page links
and saved in the browser.

Two separate pages:

| URL | What it is |
| --- | --- |
| `/` | **Viewer**: the feed only. |
| `/manage/` | **Control**: add / edit / reorder / delete videos, and player settings. |

Open them in two tabs or windows of the same browser: every change on `/manage/` shows up
in the viewer at once, without a reload. Both pages read the same `localStorage`, so this
works **only within one browser on one device**. Controlling a viewer on another device
needs a shared backend (see "Swapping localStorage" below).

## Run locally

Requires Node 20+.

```bash
npm install
npm run dev -- --host     # http://localhost:5173, and a Network URL for your phone
npm test                  # unit tests
npm run build && npm run preview
```

Run it locally if a preview pane does not render the embedded frame: preview sandboxes
often block third-party iframes. To test on an iPhone, open the "Network" URL that
`npm run dev -- --host` prints, from a phone on the same Wi-Fi.

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` tests, builds and deploys `dist/` on every push to `main`
(and to the initial development branch), or manually from the Actions tab.
In **Settings → Pages**, the source must be **GitHub Actions**, and the `github-pages`
environment (Settings → Environments) must allow the branch you deploy from.
The build uses a relative base path, so it works under `/GedesPoll/` without configuration.

## How embeds are handled

- A video's **page link** (`pageUrl`) is only ever opened in a new tab by "צפייה בארכיון".
  It is never put in an iframe. The form rejects a page link pasted into the embed field.
- The **official embed URL** (`embedUrl`) is optional and must be the one the archive
  supplies. You can paste the archive's whole `<iframe …>` snippet; the `src` is extracted.
- The app does not autoplay, does not read the frame's DOM, does not message or control
  the player, and does not download, scrape or proxy anything. The user presses Play
  inside the player.
- Leaving a card removes its iframe, so the player resets.
- "צפייה בארכיון" is always visible, in a strip below the video area so it never covers
  the player's controls.

**Known limitation:** the sample embed (`https://jfc.org.il/news_journal/27479-2/?mode=iframe`)
currently redirects to the full JFC page, with site menus and a cookie banner, not a clean
player. Playback inside the frame is unverified. The archive link is the reliable path.

## Player settings (`/manage/`, bottom of the page)

| Setting | Default | What it does |
| --- | --- | --- |
| Open the embedded player automatically | on | Cards with an embed URL show the player without a tap. Off: the player loads only after a tap on "הצגת נגן מוטמע". |
| Fill the screen (zoom) | on | The frame is laid out as a 16:9 landscape box as tall as the card and centred; the sides are cut off. |
| Extra zoom, horizontal / vertical shift | ×1, 0%, 0% | Aim the crop. The app cannot know where the video sits inside the embedded page, so if the frame shows a whole archive page, adjust these until the video is centred. Applied live, without reloading the frame. |
| Preload players of the next cards | 2 | 0–3. The active card plus this many following cards have their iframe loaded. Never more than 1 + this number of iframes. |
| Start-time URL parameter | `t` | See below. |

"Preloaded" means the browser started loading the embed page. It does not mean the video
is buffered or will start instantly.

### Start time

Each video has an optional start time (edit the video; `1:00` or seconds). Because the app
does not control the player, the only way to pass it is a URL parameter on the embed link,
e.g. `…?mode=iframe&t=60`. **This works only if the archive's player honors such a
parameter, which is not verified for JFC.** If their player uses a different name, change
it in the settings. With no start time set, the embed URL is used exactly as supplied.

The iframe rules live in one pure, unit-tested file: `src/feed/embedState.ts`.

## Code map

| Path | Role |
| --- | --- |
| `index.html`, `src/main.tsx`, `src/ViewerApp.tsx` | Viewer page. |
| `manage/index.html`, `src/manage-main.tsx`, `src/manage/` | Control page: list, form, validation, settings panel. |
| `src/storage/` | Video storage layer. Pages use only `useVideos()`. |
| `src/settings/` | Settings model and its storage. Pages use only `useSettings()`. |
| `src/feed/` | Feed: scroll-snap, IntersectionObserver, embed rules, caption. |
| `src/player/ArchivePlayer.tsx` | The iframe, isolated from the feed. |
| `src/data/seedVideos.json` | Dummy starting data (placeholder titles and credits). |

### Swapping localStorage for an API or database

`src/storage/videoStore.ts` defines the `VideoStore` interface (`list`, `save`, `reset`,
`subscribe`). `src/storage/index.ts` has one line that picks the implementation. Write an
API- or DB-backed `VideoStore` and export it there; no screen needs to change. Settings
follow the same pattern in `src/settings/settingsStore.ts`. A shared backend is also what
would let `/manage/` on one device control a viewer on another. For a remote
backend, either keep a local cache behind the same sync interface and sync in the
background, or make the interface async and add loading states to `useVideos()`.

### Adding playback control later

Only if the archive provides an authorized embed and player API: implement it inside
`src/player/ArchivePlayer.tsx`. The feed only tells the player its URL and whether it is
visible.

## Device checklist (Chrome and Safari on iPhone)

Automated checks cover these in desktop Chromium with iPhone emulation. Real Safari and
real Chrome on iOS still need a manual pass:

**Edits survive refresh**
- [ ] Add a video, edit a title, reorder, delete. Pull to refresh / reload. Everything is as you left it.
- [ ] Close the tab, reopen the site. Still there.
- [ ] Feed shows the new order and text without a reload.
- [ ] Safari Private Browsing: the app still works (edits may not persist; that is expected).

**Fast scrolling**
- [ ] Flick hard several times. The feed always rests on exactly one full card.
- [ ] Caption, year and credit match the card that is showing.
- [ ] Address bar showing/hiding (Safari) does not leave a half card visible.
- [ ] Rotate to landscape and back; the active card stays aligned.

**Iframes do not accumulate**
- [ ] Connect the phone to desktop dev tools (Safari → Develop → iPhone; Chrome → `chrome://inspect`) and run `document.querySelectorAll('iframe').length`:
  - never more than 1 + the "preload" setting (3 by default, 4 at most)
  - with "open automatically" off and before any tap: `0`
- [ ] Scroll back and forth 20+ times; the count stays within the limit and the page stays responsive. If the phone gets slow or hot, lower the preload setting.
- [ ] Open `/manage/`: `0`.
- [ ] If audio was playing in the frame, it stops when you leave the card.

**Two pages**
- [ ] Viewer in one tab, `/manage/` in another: changing zoom, shift or preload updates the viewer without a reload.
- [ ] Settings survive refresh.
- [ ] Reload `/manage/` directly (deep link) on GitHub Pages; it loads.

**Embed and fallback**
- [ ] The caption strip sits below the video area and does not cover the player's controls.
- [ ] Zoomed view: the Play button is reachable. If it is cut off, adjust zoom / shift in settings.
- [ ] Controls inside the frame respond to taps (the frame may show the full JFC page; see the limitation above).
- [ ] "צפייה בארכיון" opens the archive page in a new tab, with and without the player shown.
- [ ] The caption strip clears the iPhone home indicator.
