import SwiftUI
import SpellingCore

/// Asks a grown-up to solve a multiplication problem before showing `content`.
/// Kids Category apps must keep settings and links out of the app behind a gate like this.
struct ParentalGate<Content: View>: View {
    @ViewBuilder var content: () -> Content

    @State private var question = ParentalGateQuestion.random()
    @State private var answer = ""
    @State private var isUnlocked = false
    @State private var wasWrong = false
    @FocusState private var answerIsFocused: Bool
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        if isUnlocked {
            content()
        } else {
            gate
        }
    }

    private var gate: some View {
        NavigationStack {
            Form {
                Section {
                    LabeledContent {
                        TextField("Answer", text: $answer)
                            .keyboardType(.numberPad)
                            .multilineTextAlignment(.trailing)
                            .focused($answerIsFocused)
                    } label: {
                        Text("\(question.prompt) =")
                            .font(.title2.weight(.semibold))
                            .monospacedDigit()
                    }
                    if wasWrong {
                        Label("Not quite. Try this one.", systemImage: "xmark.circle")
                            .foregroundStyle(.orange)
                    }
                } header: {
                    Text("Ask a grown-up")
                } footer: {
                    Text("Grown-ups: solve this to open Settings.")
                }
            }
            .navigationTitle("Grown-ups only")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Continue", action: check)
                        .disabled(answer.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            .onAppear { answerIsFocused = true }
        }
    }

    private func check() {
        if question.isAnswered(by: answer) {
            isUnlocked = true
        } else {
            wasWrong = true
            answer = ""
            question = ParentalGateQuestion.random()
        }
    }
}

#Preview {
    ParentalGate { Text("Settings") }
}
