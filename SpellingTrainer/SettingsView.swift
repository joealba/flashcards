import SwiftUI
import SpellingCore

struct SettingsView: View {
    @Binding var wordListURL: String
    @Binding var quizMode: Bool
    @State private var draft = ""
    @State private var draftQuizMode = false
    @Environment(\.dismiss) private var dismiss

    private var trimmedDraft: String {
        draft.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    private var draftIsValid: Bool {
        trimmedDraft.isEmpty || WordList.rawURL(from: trimmedDraft) != nil
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("https://gist.github.com/…", text: $draft)
                        .keyboardType(.URL)
                        .textContentType(.URL)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    if !draftIsValid {
                        Label("The link must start with https://", systemImage: "exclamationmark.triangle")
                            .foregroundStyle(.orange)
                    }
                } header: {
                    Text("Word list link")
                } footer: {
                    Text("Paste the link to a GitHub gist or any plain-text file. Put one word on each line. Lines starting with # are skipped.")
                }

                Section {
                    Toggle("Quiz mode", isOn: $draftQuizMode)
                } footer: {
                    Text("Each word is read aloud but hidden. Spell it, then tap the card to check.")
                }
            }
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        wordListURL = trimmedDraft
                        if draftQuizMode != quizMode {
                            Analytics.quizModeChanged(enabled: draftQuizMode)
                        }
                        quizMode = draftQuizMode
                        dismiss()
                    }
                    .disabled(!draftIsValid)
                }
            }
            .onAppear {
                draft = wordListURL
                draftQuizMode = quizMode
            }
        }
    }
}
