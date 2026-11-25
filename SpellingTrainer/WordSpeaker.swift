import AVFoundation

/// Reads a word aloud, a little slower than normal speech so it's easy to hear.
@MainActor
final class WordSpeaker {
    private let synthesizer = AVSpeechSynthesizer()

    func speak(_ word: String) {
        // Play even when the ring/silent switch is on, since kids' phones are often muted.
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: .duckOthers)
        try? AVAudioSession.sharedInstance().setActive(true)

        synthesizer.stopSpeaking(at: .immediate)
        let utterance = AVSpeechUtterance(string: word)
        utterance.voice = AVSpeechSynthesisVoice(language: "en-US")
        utterance.rate = AVSpeechUtteranceDefaultSpeechRate * 0.85
        synthesizer.speak(utterance)
    }

    func stop() {
        synthesizer.stopSpeaking(at: .immediate)
    }
}
