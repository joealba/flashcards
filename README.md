# Fifth grade spelling champion trainer

A web app that loads a spelling list from a public plain-text link (such as a GitHub gist) and shows the words one at a time in random order. Swipe left to see the next word, or use the *Next word* button or the right arrow key. After every word has been shown, the list reshuffles and a new round starts. In quiz mode, each word is read aloud and stays hidden until the card is tapped.

**Open it:** https://joealba.github.io/flashcards/

It's a progressive web app: it can be installed on a phone, tablet or computer, and works offline after the first visit.

## Word list format

One word per line. Blank lines and lines starting with `#` are skipped, and repeated words are dropped.

```
# Week 12
necessary
separate
rhythm
```

## Using your own list

1. Make a **public** gist containing a single file, and copy its page link (`https://gist.github.com/<user>/<id>`).
2. Paste the link in Settings (gear icon), or change `DEFAULT_LIST_URL` in `src/wordList.ts` so the app comes with it.

The app converts a gist page link to that gist's latest raw text, so editing the gist updates the app. GitHub may take a few minutes to serve the new version. Tap the reload button to fetch the list again. The last list that loaded is saved for offline use.

Links to other sites work only if the site allows cross-origin requests (CORS). Gists do. Very long lists (over about 100,000 characters) work but aren't saved for offline use.

## Running

Requires Node.js 22.12 or newer (24 is what it's developed with; 23 and 25 aren't supported).

```sh
npm install
npm run dev       # development server
npm test          # unit tests
npm run build     # type check, then build into dist/
npm run preview   # serve dist/, with the service worker
```

## Hosting

Every push to `main` is tested, built and deployed to GitHub Pages by `.github/workflows/deploy.yml`.

To host it somewhere else, upload `dist/` to any static host, at the root or in a subfolder. It must be served over HTTPS (except on localhost), or browsers won't install it or run it offline.

To install it on an iPhone or iPad, open the site in Safari and choose *Share → Add to Home Screen*. In Chrome or Edge, use the install button in the address bar or menu.

After a new version is deployed, each device downloads it in the background the next time the app opens, and shows it the time after that. The home-screen icon may not change on its own. To get a new one, remove the app and add it again; copy any custom word list link from Settings first, in case it's removed too.

## Moving from the iOS app

This replaces the iPhone/iPad app that was shared through TestFlight. Open the site and install it as above. A custom word list link doesn't carry over, so paste it into Settings again on each device.

## Privacy

The app collects no data and has no analytics or ads. Beyond its own files, the only thing it downloads is the word list. Words are read aloud by the browser's speech feature. The app picks the device's own voice when it can, but some browsers may use an online voice, which sends them the word.
