import Foundation
import TelemetryDeck

/// Anonymous usage analytics through TelemetryDeck.
///
/// Only counts and settings are sent. No personal data, spelling words or links are included.
/// Analytics stays off when the build has no TelemetryDeck App ID (see Config/Secrets.example.xcconfig).
enum Analytics {
    static func start() {
        guard let appID = infoValue("TelemetryDeckAppID") else { return }
        let config = TelemetryDeck.Config(appID: appID, namespace: infoValue("TelemetryDeckNamespace"))
        TelemetryDeck.initialize(config: config)
    }

    static func wordListLoaded(wordCount: Int) {
        signal("WordList.loaded", ["wordCount": String(wordCount)], floatValue: Double(wordCount))
    }

    static func wordListFailed(reason: String) {
        signal("WordList.loadFailed", ["reason": reason])
    }

    static func roundCompleted(wordCount: Int, quizMode: Bool) {
        signal("Study.roundCompleted", ["wordCount": String(wordCount), "quizMode": String(quizMode)])
    }

    static func quizModeChanged(enabled: Bool) {
        signal("Settings.quizModeChanged", ["enabled": String(enabled)])
    }

    private static func signal(_ name: String, _ parameters: [String: String], floatValue: Double? = nil) {
        guard TelemetryManager.isInitialized else { return }
        TelemetryDeck.signal(name, parameters: parameters, floatValue: floatValue)
    }

    private static func infoValue(_ key: String) -> String? {
        guard let value = Bundle.main.object(forInfoDictionaryKey: key) as? String else { return nil }
        let trimmed = value.trimmingCharacters(in: .whitespaces)
        return trimmed.isEmpty ? nil : trimmed
    }
}
