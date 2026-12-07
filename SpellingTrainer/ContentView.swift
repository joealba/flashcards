import SwiftUI
import SpellingCore

struct ContentView: View {
    @AppStorage("wordListURL") private var wordListURL = WordList.defaultURL
    @State private var store = WordStore()
    @State private var showingSettings = false
    @State private var dragOffset: CGFloat = 0
    @State private var cardID = 0
    @State private var speaker = WordSpeaker()
    @AppStorage("quizMode") private var quizMode = false
    @State private var isRevealed = false

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                Text("Fifth grade spelling champion trainer")
                    .font(.title2.weight(.bold))
                    .fontDesign(.rounded)
                    .multilineTextAlignment(.center)

                if case .failed(let message) = store.status, !store.deck.isEmpty {
                    Label("Couldn't update the list, so using the saved one. \(message)",
                          systemImage: "wifi.exclamationmark")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }

                mainContent
                    .frame(maxHeight: .infinity)
            }
            .padding()
            .frame(maxWidth: .infinity)
            .background(Color(.systemGroupedBackground))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Reload list", systemImage: "arrow.clockwise") {
                        Task { await store.load(from: wordListURL) }
                    }
                    .disabled(wordListURL.isEmpty || store.status == .loading)
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Settings", systemImage: "gearshape") {
                        showingSettings = true
                    }
                }
            }
            .sheet(isPresented: $showingSettings) {
                ParentalGate {
                    SettingsView(wordListURL: $wordListURL)
                }
            }
            .task(id: wordListURL) {
                if wordListURL.isEmpty {
                    store.clear()
                } else {
                    await store.load(from: wordListURL)
                }
            }
        }
    }

    @ViewBuilder
    private var mainContent: some View {
        if !store.deck.isEmpty {
            flashcards
        } else if store.status == .loading {
            ProgressView("Loading words…")
        } else if case .failed(let message) = store.status {
            ContentUnavailableView {
                Label("Couldn't load the words", systemImage: "wifi.exclamationmark")
            } description: {
                Text(message)
            } actions: {
                Button("Try again") { Task { await store.load(from: wordListURL) } }
                Button("Change link") { showingSettings = true }
            }
        } else {
            ContentUnavailableView {
                Label("No word list yet", systemImage: "list.bullet.rectangle")
            } description: {
                Text("Add the link to your spelling list to get started.")
            } actions: {
                Button("Add word list") { showingSettings = true }
                    .buttonStyle(.borderedProminent)
            }
        }
    }

    private var flashcards: some View {
        VStack(spacing: 16) {
            Toggle("Quiz mode", systemImage: "ear", isOn: $quizMode)
                .fixedSize()
                .accessibilityHint("Each word is read aloud but hidden. Spell it, then tap the card to check.")

            GeometryReader { geo in
                ZStack {
                    WordCard(word: store.deck.current ?? "", isHidden: isWordHidden)
                        .id(cardID)
                        .offset(x: dragOffset)
                        .rotationEffect(.degrees(dragOffset / 30))
                        .transition(.asymmetric(insertion: .move(edge: .trailing),
                                                removal: .move(edge: .leading)))
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .contentShape(Rectangle())
                .onTapGesture { revealWord() }
                .gesture(swipeGesture(width: geo.size.width))
            }
            .frame(maxHeight: 360)
            .accessibilityElement(children: .combine)
            .accessibilityHint("Swipe left, or use the Next word action, to see another word.")
            .accessibilityAction(named: "Next word") { nextWord() }
            .accessibilityAction(named: "Show word") { revealWord() }

            Button(quizMode ? "Say it again" : "Say the word", systemImage: "speaker.wave.2.fill") {
                speakCurrentWord()
            }
            .buttonStyle(.borderedProminent)
            .controlSize(.large)
            .buttonBorderShape(.capsule)

            Text(progressText)
                .font(.subheadline.weight(.medium))
                .monospacedDigit()

            Label(isWordHidden ? "Tap the card to see the word" : "Swipe left for the next word",
                  systemImage: "hand.draw")
                .font(.footnote)
                .foregroundStyle(.secondary)
        }
        // Keep the card phone-sized on iPad so the word stays the focus.
        .frame(maxWidth: 600)
        .sensoryFeedback(.impact(weight: .light), trigger: cardID)
        .onAppear { startQuizCard() }
        .onChange(of: quizMode) { startQuizCard() }
        .onChange(of: store.deck.words) { startQuizCard() }
    }

    private var isWordHidden: Bool {
        quizMode && !isRevealed
    }

    private var progressText: String {
        let deck = store.deck
        let text = "Word \(deck.position + 1) of \(deck.count)"
        return deck.round > 1 ? "\(text) · Round \(deck.round)" : text
    }

    private func swipeGesture(width: CGFloat) -> some Gesture {
        DragGesture(minimumDistance: 10)
            .onChanged { value in
                let dx = value.translation.width
                // The card follows the finger to the left and resists being pulled right.
                dragOffset = dx < 0 ? dx : dx / 4
            }
            .onEnded { value in
                let distance = min(value.translation.width, value.predictedEndTranslation.width)
                if distance < -width / 4 {
                    nextWord()
                } else {
                    withAnimation(.spring(duration: 0.3)) { dragOffset = 0 }
                }
            }
    }

    private func nextWord() {
        speaker.stop()
        withAnimation(.snappy(duration: 0.3)) {
            store.advance()
            cardID += 1
            dragOffset = 0
            isRevealed = false
        }
        startQuizCard()
    }

    /// In quiz mode, hides the current word and reads it aloud.
    private func startQuizCard() {
        isRevealed = false
        if quizMode {
            speakCurrentWord()
        }
    }

    private func revealWord() {
        guard isWordHidden else { return }
        withAnimation(.easeOut(duration: 0.2)) { isRevealed = true }
    }

    private func speakCurrentWord() {
        if let word = store.deck.current {
            speaker.speak(word)
        }
    }
}

private struct WordCard: View {
    let word: String
    var isHidden = false

    var body: some View {
        Group {
            if isHidden {
                VStack(spacing: 12) {
                    Image(systemName: "ear")
                        .font(.system(size: 56))
                    Text("Spell it, then tap to check")
                        .font(.title3.weight(.semibold))
                        .multilineTextAlignment(.center)
                }
                .foregroundStyle(.tint)
            } else {
                Text(word)
                    .font(.system(size: 64, weight: .bold, design: .rounded))
                    .lineLimit(1)
                    .minimumScaleFactor(0.3)
            }
        }
        .padding(32)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(
            RoundedRectangle(cornerRadius: 28, style: .continuous)
                .fill(Color(.secondarySystemGroupedBackground))
                .shadow(color: .black.opacity(0.12), radius: 12, y: 6)
        )
        .overlay(
            RoundedRectangle(cornerRadius: 28, style: .continuous)
                .strokeBorder(Color.accentColor.opacity(0.5), lineWidth: 3)
        )
    }
}

#Preview {
    ContentView()
}
