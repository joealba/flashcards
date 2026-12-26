# Spelling Champion Trainer — project notes

Progressive web app in TypeScript ("Fifth grade spelling champion trainer") that loads a spelling list from a public GitHub gist and shows the words one at a time in random order. Swipe left for the next word. It has a "Say the word" button and a quiz mode that reads the word aloud and hides it until the card is tapped. It replaced a SwiftUI iPhone/iPad app, whose last version is commit `ae1e2c3`.

Keep this file current: when a command, version or process below changes, update it in the same commit.

## Layout

| Path | Purpose |
|---|---|
| `index.html` | All of the page's markup, including the icons (inline SVG) and the Settings dialog |
| `src/main.ts` | Wires the page together: rendering, card animation, quiz mode, Settings |
| `src/wordList.ts` | Parses the list text; converts gist page links to raw links; `DEFAULT_LIST_URL` |
| `src/wordDeck.ts` | Shuffle logic: each word once per round, no repeat across a round boundary (unless there's only one word) |
| `src/wordStore.ts` | Downloads the list and keeps an offline copy in localStorage |
| `src/storage.ts` | localStorage wrapper that never throws (full or blocked storage) |
| `src/swipe.ts` | Swipe gesture (Pointer Events), and telling a drag from a tap |
| `src/speaker.ts` | Text-to-speech (`speechSynthesis`) |
| `src/style.css` | Styles, light and dark |
| `src/*.test.ts` | Vitest tests, next to the code they test |
| `public/icons/` | App icons. The maskable one has extra padding so Android can crop it. |
| `.github/workflows/deploy.yml` | Tests and builds, then deploys `main` to GitHub Pages |
| `vite.config.ts` | Build settings, web app manifest and service worker (`vite-plugin-pwa`) |

## Key facts

- **Stack:** Vite, TypeScript (strict), Vitest, `vite-plugin-pwa`. No UI framework and no runtime dependencies; everything in `package.json` is a dev dependency.
- **Word list:** https://gist.github.com/joealba/efb9c91da76ad1a5d97b8b6ebaabc19d. One word per line; `#` lines are skipped. Editing the gist updates the app with no new build, though GitHub's raw cache can take about 5 minutes.
- **Other list links need CORS.** Browsers report a CORS block and a lost connection the same way, so the error message covers both.
- **localStorage keys:** `wordListURL` (missing = built-in list, empty = no list), `quizMode`, `savedList` (the words and the link they came from; lists over 100,000 characters aren't saved). Use `safeStorage`, not `localStorage`, to read or write them.
- **Offline:** the service worker precaches the app's own files only. The word list's offline copy is the one in localStorage; don't add a service worker cache for it.
- **Updates:** a new version installs in the background and shows the next time the page loads. The page never reloads itself during practice. Keep `skipWaiting` in `vite.config.ts`: without it, an update waits until every open copy is closed.
- **Speech:** browsers block speech until the user interacts with the page, so when quiz mode is already on at launch, the first card says "Tap to hear the word".
- **Silent switch:** the iOS app played words on a muted phone. `speaker.ts` asks for the same in Safari (`navigator.audioSession`), but it hasn't been checked on a real iPhone.
- **Public pages for the iOS app:** the [privacy policy](https://gist.github.com/joealba/d7192b0b9c831293a80aed7be5c5ac88) and [support page](https://gist.github.com/joealba/50bf78a55a875eb44a99dd21e37c4139) describe that app, not this one. Update or retire them when it's retired.
- **Privacy:** don't add analytics, ads or tracking, and don't send user or device data anywhere.
- **Hosting:** GitHub Pages, at https://joealba.github.io/flashcards/. `.github/workflows/deploy.yml` tests and builds every pull request, and deploys every push to `main`. `base: './'` lets `dist/` run from a domain root or a subfolder.

## Commands

Node.js 22.12+ or 24 (see `engines` in `package.json`).

```sh
npm install
npm run dev         # development server (no service worker)
npm test            # unit tests
npm run typecheck
npm run build       # type check + build into dist/
npm run preview     # serve dist/; use this to check install and offline behavior
```

**Before committing:** run `npm test` and `npm run build`, then try the app in a browser. The page itself has no automated tests.

## Conventions

- **Commits:** conventional commits (`feat(scope): …`, `build(deps): …`). Commit messages don't mention tools. Keep each commit atomic.
- **Remote:** `git@github.com:joealba/flashcards.git` (public, which free GitHub Pages requires, so never commit secrets; push over SSH, since HTTPS has no saved login). Default branch `main`.
- **Colors:** taken from the school's site (https://www.spvri.org/): gold `#f9c256`, charcoal `#323236`, periwinkle `#aab6df`, light gray `#f3f3f3`. They're the variables at the top of `src/style.css`. Put charcoal text on gold and periwinkle, never white. Use only the colors, not the school's logo or mascot.
- **UI:** user-facing text is aimed at a 5th grader. Keep it short and friendly. Don't hyphenate or wrap words on the card; `fitWord` shrinks long ones.
- **Accessibility:** everything a swipe or tap does also works from the keyboard and a screen reader ("Next word" button, right arrow key, card as a button). A hidden quiz word must not be in the page.
- **Logic stays testable:** keep `wordList`, `wordDeck` and `wordStore` free of DOM code.
