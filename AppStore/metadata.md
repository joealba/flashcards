# App Store listing — Spelling Champion Trainer

Copy these into App Store Connect. Lengths are checked against Apple's limits (in brackets).

## App Information

- **Name** [30]: Spelling Champion Trainer
- **Subtitle** [30]: Practice your weekly words
- **Primary category:** Education
- **Secondary category:** (none)
- **Kids category:** yes, **Ages 9–11**. Guideline 1.3 applies: no analytics, ads or third-party SDKs, and Settings is behind a parental gate.
- **Content rights:** No, the app doesn't contain, show or access third-party content.
- **Privacy Policy URL:** https://gist.github.com/joealba/d7192b0b9c831293a80aed7be5c5ac88

## Age rating

Answer **None** / **No** to every question (no violence, mature themes, gambling, contests, user-generated content, web browsing, messaging or ads). Result: **4+**.

## App Privacy

**Data not collected.** (Builds 1–3 sent analytics through TelemetryDeck; build 4 removed it.)

## Pricing and Availability

Free. All countries, or the US only if you prefer.

## Version 1.0

**Promotional text** [170]:

Get ready for spelling tests! Hear each word, spell it, then tap to check. Practice the list in a new random order every round.

**Description** [4000]:

Spelling Champion Trainer helps students practice their spelling words one card at a time.

HOW IT WORKS
• Each word appears on a big, easy-to-read card.
• Swipe left for the next word. Words come in a random order, and every word is shown once before the list starts over.
• Tap "Say the word" to hear it read aloud.

QUIZ MODE
Flip the Quiz mode switch above the card to practice like a real spelling test. The app reads each word aloud while the card stays hidden. Spell it on paper or out loud, then tap the card to check your answer.

USE YOUR OWN WORD LIST
The app comes with a fifth-grade practice list. Parents and teachers can use their own list instead: put one word per line in a public GitHub gist or any plain-text file on the web, and paste the link into Settings (grown-ups only: it asks a quick math question first). When you update the list, the app picks up the new words. The last list is saved, so practice works offline too.

PRIVATE BY DESIGN
• No accounts, no ads, no in-app purchases.
• No data is collected. No analytics or tracking.

**Keywords** [100]:

spell,words,test,practice,flashcards,quiz,school,vocabulary,kids,grade,homework,study,bee,teacher

**Support URL:** https://gist.github.com/joealba/50bf78a55a875eb44a99dd21e37c4139

**Marketing URL:** (optional; leave empty)

**Copyright:** 2026 Joe Alba

## App Review information

- **Sign-in required:** No
- **Contact:** your name, phone and email
- **Notes:**

> No login or account. On launch the app downloads a public plain-text word list from a GitHub gist (one word per line) and shows the words one at a time. Swipe left on the card for the next word; "Say the word" uses on-device text-to-speech. Settings (gear icon, top right) is behind a parental gate: solve the two-digit multiplication problem shown (for example 23 × 14 = 322) to open it. It has only the word list link. The "Quiz mode" switch above the card is not gated: in quiz mode each word is spoken while the card is hidden, and tapping the card reveals it. No analytics, ads, tracking or third-party SDKs; the app collects no user or device data. Its only network request downloads the plain-text word list.

## Screenshots

Upload from `AppStore/screenshots/` in this order:

| Slot | iPhone with Dynamic Island, medium (1206×2622), **required** | iPhone with Dynamic Island, large (1320×2868), optional | iPad 13" (2064×2752), required |
|---|---|---|---|
| 1 | `iphone-6.3-1-word.png` | `iphone-6.9-1-word.png` | `ipad-13-1-word.png` |
| 2 | `iphone-6.3-2-quiz.png` | `iphone-6.9-2-quiz.png` | `ipad-13-2-quiz.png` |
| 3 | `iphone-6.3-3-dark.png` | `iphone-6.9-3-dark.png` | `ipad-13-3-dark.png` |

App Store Connect requires the **medium** Dynamic Island iPhone set; it rejects the listing ("You must upload a screenshot for iPhone with Dynamic Island") if only the large set is uploaded.

To retake them, use the simulator steps in CLAUDE.md ("App Store screenshots").

## Links

Both pages are public gists. Edit them on GitHub; the URLs stay the same.

- **Privacy policy:** https://gist.github.com/joealba/d7192b0b9c831293a80aed7be5c5ac88
- **Support:** https://gist.github.com/joealba/50bf78a55a875eb44a99dd21e37c4139

Update the privacy policy whenever data handling changes. It must say the app collects no data (TelemetryDeck was removed in build 4).
