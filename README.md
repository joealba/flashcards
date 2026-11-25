# Fifth grade spelling champion trainer

An iPhone/iPad app that loads a spelling list from a public plain-text link (such as a GitHub gist). It shows the words one at a time in random order. Swipe left to see the next word. After every word has been shown, the list reshuffles and a new round starts.

## Word list format

One word per line. Blank lines and lines starting with `#` are skipped, and repeated words are dropped.

```
# Week 12
necessary
separate
rhythm
```

## Setup

1. Make a **public** gist containing a single file, and copy its page link (`https://gist.github.com/<user>/<id>`).
2. Paste the link on the app's Settings screen (gear icon), or set it in `WordList.defaultURL` so the app comes with it.

The app converts a gist page link to that gist's latest raw text, so editing the gist updates the app. GitHub may take a few minutes to serve the new version. Tap the reload button to fetch the list again. The last list that loaded is saved for offline use.

## Running

Open `SpellingTrainer.xcodeproj` in Xcode 26, choose your team under *Signing & Capabilities*, then run it on a simulator or a device. The minimum iOS version is 17.

## Analytics (optional)

The app sends anonymous usage counts to [TelemetryDeck](https://telemetrydeck.com): lists loaded, load failures, rounds completed and quiz-mode changes. It never sends spelling words, links or personal data.

To turn analytics on, copy `Config/Secrets.example.xcconfig` to `Config/Secrets.xcconfig` and fill in your TelemetryDeck App ID and namespace. Git ignores `Secrets.xcconfig`. Without that file, the app builds and runs with analytics off. Debug builds show up in TelemetryDeck's **Test Mode**.

## Releasing to TestFlight

1. Raise the build number (*General → Build*) for every upload. Raise the version (*General → Version*) when releasing new features.
2. Choose *Any iOS Device* as the destination, then *Product → Archive*.
3. In the Organizer, choose *Distribute App → TestFlight & App Store*.
4. In App Store Connect → TestFlight, add the build to your tester group. Each build expires after 90 days.
