# Spelling Champion Trainer — project notes

SwiftUI iPhone/iPad app ("Fifth grade spelling champion trainer") that loads a spelling list from a public GitHub gist and shows the words one at a time in random order. Swipe left for the next word. It has a "Say the word" button and a quiz mode that reads the word aloud and hides it until the card is tapped. Distributed to family through TestFlight.

Keep this file current: when a command, version, ID or process below changes, update it in the same commit.

## Layout

| Path | Purpose |
|---|---|
| `SpellingTrainer/` | All app sources and assets. The Xcode group **syncs with the folder** (objectVersion 77), so new files added here join the target automatically; no project edits are needed. |
| `Packages/SpellingCore/` | Local Swift package with the pure logic and its tests; the app links its `SpellingCore` library |
| `Packages/SpellingCore/Sources/SpellingCore/WordList.swift` | Parses the list text; converts gist page links to raw links |
| `Packages/SpellingCore/Sources/SpellingCore/WordDeck.swift` | Shuffle logic: each word once per round, no repeat across a round boundary |
| `Packages/SpellingCore/Sources/SpellingCore/ParentalGateQuestion.swift` | Two-digit multiplication problem for the parental gate |
| `Packages/SpellingCore/Tests/SpellingCoreTests/` | Swift Testing tests for `WordList`, `WordDeck` and `ParentalGateQuestion` |
| `SpellingTrainer/WordListDefaults.swift` | `WordList.defaultURL`, the built-in gist link (app-specific, so it's not in the package) |
| `SpellingTrainer/WordStore.swift` | Downloads the list and keeps an offline copy in UserDefaults |
| `SpellingTrainer/ContentView.swift` | Main screen: card, swipe gesture, quiz mode switch |
| `SpellingTrainer/SettingsView.swift` | Word list link (applied on Save); opened only through the parental gate |
| `SpellingTrainer/ParentalGate.swift` | "Ask a grown-up" math problem shown before Settings opens |
| `SpellingTrainer/WordSpeaker.swift` | Text-to-speech (`AVSpeechSynthesizer`; plays even with the silent switch on) |
| `SpellingTrainer/PrivacyInfo.xcprivacy` | Privacy manifest. Declares no collected data; keep it that way (see Kids Category below) |
| `Config/ExportOptions.plist` | App Store Connect upload settings for `xcodebuild -exportArchive` |

## Key facts

- **Bundle ID:** `com.joealba.SpellingChampion`
- **Team:** `F3ZURHHWX9`
- **Minimum iOS version:** 17.0
- **Swift:** 6 language mode
- **Xcode:** 27.2 (build `27B52`, `/Applications/Xcode.app`, the `xcode-select` default), on a macOS 27.3 beta. No Xcode beta is installed. **Never archive releases with an Xcode beta:** App Store Connect accepts beta-SDK builds for TestFlight but won't let them be added to an App Store version, and the build is greyed out with no reason shown. Before uploading, check that the archive's `DTXcodeBuild` has no trailing lowercase letter (e.g. `17F113`, not `27C5035i`):
  `/usr/libexec/PlistBuddy -c "Print :DTXcodeBuild" build/SpellingTrainer.xcarchive/Products/Applications/SpellingTrainer.app/Info.plist`
- **SDK deadline:** starting **April 2027**, App Store Connect only accepts builds made with the iOS 27 SDK (Xcode 27+). Met since Xcode 27.2 (installed about 2026-12-03).
- **Display name:** "Spelling Champ" (`INFOPLIST_KEY_CFBundleDisplayName`). The App Store Connect name is limited to 30 characters.
- **Word list:** https://gist.github.com/joealba/efb9c91da76ad1a5d97b8b6ebaabc19d. One word per line; `#` lines are skipped. Editing the gist updates the app with no new build, though GitHub's raw cache can take about 5 minutes.
- **Dependencies:** only the local `Packages/SpellingCore` package. No remote packages.
- **Kids Category (App Review Guideline 1.3):** the app is submitted in the Kids Category. Don't add analytics, ads, tracking or any third-party SDK, and don't send any user or device data anywhere. TelemetryDeck was removed in build 4 for this reason: its SDK sends the device model, time zone and a hashed device ID with every signal. Settings (which can change the word list link) opens only through `ParentalGate`; put anything else that leaves the app, such as links or purchases, behind it too.

## Commands

Run everything from the repository root. `xcode-select` points at `/Applications/Xcode.app`.

```sh
# Simulator (iOS 27.2 runtime installed)
SIM="iPhone 17"

# Build for the simulator (this is also the compile check)
xcodebuild -project SpellingTrainer.xcodeproj -scheme SpellingTrainer \
  -destination "platform=iOS Simulator,name=$SIM" -derivedDataPath build/dd build

# Install and launch in the simulator
xcrun simctl boot "$SIM" 2>/dev/null; open -a Simulator
xcrun simctl install "$SIM" build/dd/Build/Products/Debug-iphonesimulator/SpellingTrainer.app
xcrun simctl launch "$SIM" com.joealba.SpellingChampion
xcrun simctl io "$SIM" screenshot build/screen.png

# Turn quiz mode on/off without the UI (app must be relaunched)
xcrun simctl spawn "$SIM" defaults write com.joealba.SpellingChampion quizMode -bool YES
```

`build/` is git-ignored. Right after a reboot or a runtime install, the first `simctl launch` can fail with "No such process", and CoreSimulatorService sometimes drops its connection. Run `simctl boot` again, wait, then retry.

### Tests

```sh
swift test --package-path Packages/SpellingCore    # runs on the Mac in seconds; no simulator
```

- **What's tested:** the logic in `SpellingCore` (list parsing, gist link conversion, shuffle rounds, parental gate answers), using Swift Testing (`import Testing`, `@Test`, `#expect`). Put new non-UI logic in the package, as `public` API, and test it there.
- **Before committing:** run `swift test`, the simulator build, and a quick launch of the app. The UI has no automated tests.
- **Why no simulator test target:** on the macOS 27 beta with Xcode 26.6, `xcodebuild test` on the simulator failed ("The test runner hung before establishing connection", 0 test sessions in testmanagerd). That's why the testable code lives in a package. Not yet rechecked with Xcode 27.2; try a UI or hosted test target again.

### Bump versions

The version and build number are build settings in `project.pbxproj`; there's no Info.plist entry to edit. Every TestFlight upload needs a **new build number**. Raise the version for user-visible releases.

```sh
P=SpellingTrainer.xcodeproj/project.pbxproj
# Build number +1
B=$(grep -m1 -oE 'CURRENT_PROJECT_VERSION = [0-9]+' $P | grep -oE '[0-9]+$')
sed -i '' -E "s/CURRENT_PROJECT_VERSION = [0-9]+;/CURRENT_PROJECT_VERSION = $((B+1));/" $P
# Version (e.g. 1.1)
sed -i '' -E 's/MARKETING_VERSION = [0-9.]+;/MARKETING_VERSION = 1.1;/' $P
# Verify
xcodebuild -project SpellingTrainer.xcodeproj -target SpellingTrainer -showBuildSettings 2>/dev/null \
  | grep -E ' (MARKETING_VERSION|CURRENT_PROJECT_VERSION) ='
```

Commit it as `chore(release): bump build to N` or `chore(release): version X.Y (N)`.

### Deploy to TestFlight

Requires Xcode signed in to the developer account (Settings → Accounts). Uploading is outward-facing: **confirm with the user before running the export/upload step.**

```sh
# 1. Archive (signed, Release)
xcodebuild -project SpellingTrainer.xcodeproj -scheme SpellingTrainer -configuration Release \
  -destination 'generic/platform=iOS' -archivePath build/SpellingTrainer.xcarchive \
  -allowProvisioningUpdates archive

# 2. Upload to App Store Connect (uses Config/ExportOptions.plist: method app-store-connect, destination upload)
xcodebuild -exportArchive -archivePath build/SpellingTrainer.xcarchive \
  -exportOptionsPlist Config/ExportOptions.plist -exportPath build/export -allowProvisioningUpdates
```

- **Local export check:** to build an `.ipa` without uploading, use a copy of `ExportOptions.plist` with `destination` set to `export`. Both archive and export were tested and work.
- **After uploading:** processing takes about 10–30 minutes. Then add the build to the external tester group in App Store Connect → TestFlight. Each build expires after 90 days.
- **Contract errors:** an error like `PLATFORM_NOT_ALLOWED_DUE_TO_CONTRACT_STATE` means an agreement isn't accepted. Accept it at developer.apple.com/account and in App Store Connect → Business. Nothing in the code needs changing.
- **Privacy answers:** if data collection changes, update `PrivacyInfo.xcprivacy` and the App Privacy answers in App Store Connect. Currently declared: **Data not collected**.

### App Store screenshots and listing

The listing text, review notes and privacy answers are in `AppStore/metadata.md`. Screenshots are in `AppStore/screenshots/`, three per device (word, quiz, dark):
- **iPhone with Dynamic Island, medium display:** iPhone 17, 1206×2622. **Required** by App Store Connect.
- **iPhone with Dynamic Island, large display:** iPhone 17 Pro Max, 1320×2868. Optional.
- **iPad 13-inch:** iPad Pro 13-inch (M5), 2064×2752. Required, because the app supports iPad. To retake them after a UI change, first build for the simulator, then:

```sh
APP=build/dd/Build/Products/Debug-iphonesimulator/SpellingTrainer.app; BID=com.joealba.SpellingChampion
shot() { D="$1"; N=$2
  xcrun simctl boot "$D" 2>/dev/null; xcrun simctl bootstatus "$D" -b >/dev/null
  xcrun simctl status_bar "$D" override --time "9:41" --dataNetwork wifi --wifiMode active --wifiBars 3 --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100
  xcrun simctl install "$D" $APP; xcrun simctl terminate "$D" $BID 2>/dev/null
  xcrun simctl ui "$D" appearance light; xcrun simctl spawn "$D" defaults write $BID quizMode -bool NO
  xcrun simctl launch "$D" $BID >/dev/null; sleep 6; xcrun simctl io "$D" screenshot AppStore/screenshots/$N-1-word.png
  xcrun simctl terminate "$D" $BID; xcrun simctl spawn "$D" defaults write $BID quizMode -bool YES
  xcrun simctl launch "$D" $BID >/dev/null; sleep 5; xcrun simctl io "$D" screenshot AppStore/screenshots/$N-2-quiz.png
  xcrun simctl terminate "$D" $BID; xcrun simctl spawn "$D" defaults write $BID quizMode -bool NO; xcrun simctl ui "$D" appearance dark
  xcrun simctl launch "$D" $BID >/dev/null; sleep 5; xcrun simctl io "$D" screenshot AppStore/screenshots/$N-3-dark.png
  xcrun simctl terminate "$D" $BID; xcrun simctl ui "$D" appearance light; }
shot "iPhone 17" iphone-6.3
shot "iPhone 17 Pro Max" iphone-6.9
shot "iPad Pro 13-inch (M5)" ipad-13
```

If two simulators share a name, pass the UDID from `xcrun simctl list devices available` instead of the name. The iOS 27.2 runtime came with "iPhone 17" and "iPad Pro 13-inch (M5)"; "iPhone 17 Pro Max" was created with `xcrun simctl create "iPhone 17 Pro Max" com.apple.CoreSimulator.SimDeviceType.iPhone-17-Pro-Max com.apple.CoreSimulator.SimRuntime.iOS-27-2`. On iPadOS 27 the status bar shows the app name; that's expected.

Then look at every image for system banners (e.g. "Ready for Apple Intelligence" on a newly booted simulator) and retake any that have one. The privacy policy and support pages are public gists, linked in `metadata.md`.

### Upgrade Xcode

To update Xcode or the simulator runtime: install the new Xcode, then run `xcodebuild -downloadPlatform iOS`. Change `LastUpgradeCheck` only when Xcode suggests it.

## Conventions

- **Commits:** conventional commits (`feat(scope): …`, `build(xcode): …`, `chore(release): …`). Commit messages don't mention tools. Keep each commit atomic.
- **Remote:** `git@github.com:joealba/flashcards.git` (private; push over SSH, since HTTPS has no saved login). Default branch `main`.
- **Settings:** use `INFOPLIST_KEY_*` build settings in `project.pbxproj`; the app has no Info.plist file of its own.
- **UI:** user-facing text is aimed at a 5th grader. Keep it short and friendly. Don't hyphenate or wrap words on the card (`lineLimit(1)` with `minimumScaleFactor`).
- **Swift 6:** strict concurrency. `WordStore` is `@MainActor @Observable`. Keep pure logic in `Packages/SpellingCore` (Foundation only, no UI imports) so it stays testable with `swift test`. App files that use it need `import SpellingCore`.
