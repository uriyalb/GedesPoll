# GedesPoll – archive video feed (prototype)

A mobile-first, Hebrew RTL, TikTok-style vertical feed of archive videos, built with
React + TypeScript + Vite. Two screens: **פיד** (Feed) and **ניהול סרטונים** (Manage Videos).
No backend: videos are added by hand from archive page links and saved in the browser.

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
In **Settings → Pages**, the source must be **GitHub Actions**.
The build uses a relative base path, so it works under `/GedesPoll/` without configuration.

## How embeds are handled

- A video's **page link** (`pageUrl`) is only ever opened in a new tab by "צפייה בארכיון".
  It is never put in an iframe. The form rejects a page link pasted into the embed field.
- The **official embed URL** (`embedUrl`) is optional and must be the one the archive
  supplies. You can paste the archive's whole `<iframe …>` snippet; the `src` is extracted.
- No iframe exists until the user taps "הצגת נגן מוטמע" on a card. The user then presses
  Play inside the player. The app does not autoplay, does not read the frame's DOM, does
  not message or control the player, and does not download, scrape or proxy anything.
- Leaving a card removes its iframe, so the player resets.
- "צפייה בארכיון" is always visible, also while the player is shown.

**Known limitation:** the sample embed (`https://jfc.org.il/news_journal/27479-2/?mode=iframe`)
currently redirects to the full JFC page, with site menus and a cookie banner, not a clean
player. Playback inside the frame is unverified. The archive link is the reliable path.

### Preloading

- Moving forward, the posters of the next two cards are fetched (titles and descriptions
  are already in memory).
- Feature flag `preloadNextEmbed` (`src/config.ts`), **off by default**. Enable with
  `VITE_PRELOAD_NEXT_EMBED=true npm run dev`. When on, and only after the user has tapped
  "הצגת נגן מוטמע" once, one hidden iframe is loaded for the next card if that card has an
  official embed URL. When that card becomes active the same iframe element is kept and is
  shown on tap. A preloaded iframe that no longer belongs to the next card is removed.
- There are never more than two iframes: one for the active card, one preloaded.
- "Preloaded" means the browser started loading the embed page. It does not mean the video
  is buffered or will start instantly.

The rules live in one pure, unit-tested function: `src/feed/embedState.ts`.

## Code map

| Path | Role |
| --- | --- |
| `src/storage/` | Storage layer. Screens use only `useVideos()`. |
| `src/feed/` | Feed: scroll-snap, IntersectionObserver, embed rules, caption. |
| `src/player/ArchivePlayer.tsx` | The iframe, isolated from the feed. |
| `src/manage/` | Manage Videos: list, form, validation. |
| `src/data/seedVideos.json` | Dummy starting data (placeholder titles and credits). |

### Swapping localStorage for an API or database

`src/storage/videoStore.ts` defines the `VideoStore` interface (`list`, `save`, `reset`,
`subscribe`). `src/storage/index.ts` has one line that picks the implementation. Write an
API- or DB-backed `VideoStore` and export it there; no screen needs to change. For a remote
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
  - before any tap on "הצגת נגן מוטמע": `0`
  - after the tap: `1`
  - after scrolling away: `0`
  - with the flag on: never more than `2`
- [ ] Scroll back and forth 20+ times; the count stays within those limits and the page stays responsive.
- [ ] Open "ניהול סרטונים": `0`.
- [ ] If audio was playing in the frame, it stops when you leave the card.

**Embed and fallback**
- [ ] With the player shown, the caption sits below the frame and does not cover its controls.
- [ ] Controls inside the frame respond to taps (the frame may show the full JFC page; see the limitation above).
- [ ] "צפייה בארכיון" opens the archive page in a new tab, with and without the player shown.
- [ ] Bottom tab bar clears the iPhone home indicator.
