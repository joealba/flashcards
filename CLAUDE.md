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
| `Packages/SpellingCore/Tests/SpellingCoreTests/` | Swift Testing tests for `WordList` and `WordDeck` |
| `SpellingTrainer/WordListDefaults.swift` | `WordList.defaultURL`, the built-in gist link (app-specific, so it's not in the package) |
| `SpellingTrainer/WordStore.swift` | Downloads the list and keeps an offline copy in UserDefaults |
| `SpellingTrainer/ContentView.swift` | Main screen: card, swipe gesture, quiz mode |
| `SpellingTrainer/SettingsView.swift` | List link and quiz-mode switch (applied on Save) |
| `SpellingTrainer/WordSpeaker.swift` | Text-to-speech (`AVSpeechSynthesizer`; plays even with the silent switch on) |
| `SpellingTrainer/Analytics.swift` | TelemetryDeck signals; does nothing when no App ID is configured |
| `SpellingTrainer/PrivacyInfo.xcprivacy` | Privacy manifest; update it when adding data collection or SDKs |
| `Config/Base.xcconfig` | Target build settings base; optionally includes `Secrets.xcconfig` |
| `Config/Secrets.xcconfig` | **Git-ignored.** TelemetryDeck App ID and namespace. Template: `Secrets.example.xcconfig` |
| `Config/Info.plist` | Partial Info.plist that passes the xcconfig values to the app; everything else is generated from `INFOPLIST_KEY_*` build settings |
| `Config/ExportOptions.plist` | App Store Connect upload settings for `xcodebuild -exportArchive` |

## Key facts

- **Bundle ID:** `com.joealba.SpellingChampion`
- **Team:** `F3ZURHHWX9`
- **Minimum iOS version:** 17.0
- **Swift:** 6 language mode
- **Xcode:** 26.6 (`/Applications/Xcode.app`, the `xcode-select` default), on a macOS 27 beta. `/Applications/Xcode-beta.app` (27.x beta) is also installed. **Never archive releases with Xcode-beta:** App Store Connect accepts beta-SDK builds for TestFlight but won't let them be added to an App Store version, and the build is greyed out with no reason shown. Before uploading, check that the archive's `DTXcodeBuild` has no trailing lowercase letter (e.g. `17F113`, not `27C5035i`):
  `/usr/libexec/PlistBuddy -c "Print :DTXcodeBuild" build/SpellingTrainer.xcarchive/Products/Applications/SpellingTrainer.app/Info.plist`
- **SDK deadline:** starting **April 2027**, App Store Connect only accepts builds made with the iOS 27 SDK (Xcode 27+). Upgrade to the *release* Xcode 27 when it ships and before the next upload after that date (build 2 upload warning, 2026-11-27).
- **Display name:** "Spelling Champ" (`INFOPLIST_KEY_CFBundleDisplayName`). The App Store Connect name is limited to 30 characters.
- **Word list:** https://gist.github.com/joealba/efb9c91da76ad1a5d97b8b6ebaabc19d. One word per line; `#` lines are skipped. Editing the gist updates the app with no new build, though GitHub's raw cache can take about 5 minutes.
- **Dependencies:** the local `Packages/SpellingCore` package, plus one remote Swift package, TelemetryDeck `SwiftSDK` (up to next major from 2.14.2). `Package.resolved` is committed at `SpellingTrainer.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/`.
- **Analytics signals:**
  - `WordList.loaded`
  - `WordList.loadFailed`
  - `Study.roundCompleted`
  - `Settings.quizModeChanged`

  Never send spelling words, links or personal data. This is a kids' app: no advertising IDs or tracking SDKs.
- **Secrets:** never commit `Config/Secrets.xcconfig` or the TelemetryDeck App ID. Without the file, builds succeed with analytics off.

## Commands

Run everything from the repository root. `xcode-select` points at `/Applications/Xcode.app`.

```sh
# Simulator (iOS 26.5 runtime installed)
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

- **What's tested:** the logic in `SpellingCore` (list parsing, gist link conversion, shuffle rounds), using Swift Testing (`import Testing`, `@Test`, `#expect`). Put new non-UI logic in the package, as `public` API, and test it there.
- **Before committing:** run `swift test`, the simulator build, and a quick launch of the app. The UI has no automated tests.
- **Why no simulator test target:** on this macOS 27 beta with Xcode 26.6, `xcodebuild test` on the simulator fails ("The test runner hung before establishing connection", 0 test sessions in testmanagerd). That's why the testable code lives in a package. Revisit a UI or hosted test target after upgrading Xcode.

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
- **Privacy answers:** if data collection changes, update `PrivacyInfo.xcprivacy` and the App Privacy answers in App Store Connect. Currently declared: Product Interaction and Other Diagnostic Data, for analytics only, not linked to anyone and not used for tracking.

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

If two simulators share a name (this Mac has two "iPad Pro 13-inch (M5)"), pass the UDID from `xcrun simctl list devices available` instead of the name. The screenshots were taken on `3829E34F-863A-4E6A-84C2-6CFEA6CB69A2`.

Then look at every image for system banners (e.g. "Ready for Apple Intelligence" on a newly booted simulator) and retake any that have one. The privacy policy and support pages are public gists, linked in `metadata.md`.

### Upgrade dependencies

```sh
# Newest stable TelemetryDeck release
git ls-remote --tags --refs https://github.com/TelemetryDeck/SwiftSDK.git | awk -F/ '{print $3}' | grep -v beta | sort -V | tail -1

# Re-resolve to the newest version allowed (within 2.x)
rm SpellingTrainer.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/Package.resolved
xcodebuild -resolvePackageDependencies -project SpellingTrainer.xcodeproj
```

Then build, launch, and commit `Package.resolved` as `build(deps): update TelemetryDeck to X.Y.Z`. A new **major** version (3.x is in beta) means changing `minimumVersion` and `kind` on the `XCRemoteSwiftPackageReference` in `project.pbxproj` and checking the API (`TelemetryDeck.initialize(config:)`, `TelemetryDeck.signal(_:parameters:floatValue:)`).

To update Xcode or the simulator runtime: install the new Xcode, then run `xcodebuild -downloadPlatform iOS`. Change `LastUpgradeCheck` only when Xcode suggests it.

## Conventions

- **Commits:** conventional commits (`feat(scope): …`, `build(xcode): …`, `chore(release): …`). Commit messages don't mention tools. Keep each commit atomic.
- **Remote:** `git@github.com:joealba/flashcards.git` (private; push over SSH, since HTTPS has no saved login). Default branch `main`.
- **Settings:** prefer `INFOPLIST_KEY_*` build settings over new Info.plist entries. Use `Config/Info.plist` only for custom keys that need values from xcconfig files.
- **UI:** user-facing text is aimed at a 5th grader. Keep it short and friendly. Don't hyphenate or wrap words on the card (`lineLimit(1)` with `minimumScaleFactor`).
- **Swift 6:** strict concurrency. `WordStore` is `@MainActor @Observable`. Keep pure logic in `Packages/SpellingCore` (Foundation only, no UI imports) so it stays testable with `swift test`. App files that use it need `import SpellingCore`.
