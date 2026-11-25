import Foundation
import SpellingCore
import Observation

/// Downloads the word list and keeps a saved copy so studying works offline.
@MainActor
@Observable
final class WordStore {
    enum Status: Equatable {
        case idle
        case loading
        case loaded
        case failed(String)
    }

    private(set) var deck = WordDeck(words: [])
    private(set) var status: Status = .idle

    private let defaults: UserDefaults
    private static let savedWordsKey = "savedWords"
    private static let savedURLKey = "savedWordsURL"

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        if let saved = defaults.stringArray(forKey: Self.savedWordsKey), !saved.isEmpty {
            deck = WordDeck(words: saved)
        }
    }

    func advance() {
        deck.advance()
    }

    func clear() {
        deck = WordDeck(words: [])
        status = .idle
        defaults.removeObject(forKey: Self.savedWordsKey)
        defaults.removeObject(forKey: Self.savedURLKey)
    }

    func load(from link: String) async {
        guard let url = WordList.rawURL(from: link) else {
            status = .failed("That doesn't look like a valid https:// link.")
            Analytics.wordListFailed(reason: "invalidLink")
            return
        }
        // A saved list from a different link isn't a stand-in for this one.
        if defaults.string(forKey: Self.savedURLKey) != url.absoluteString {
            deck = WordDeck(words: [])
        }

        status = .loading
        do {
            var request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData)
            request.timeoutInterval = 15
            let (data, response) = try await URLSession.shared.data(for: request)
            if let http = response as? HTTPURLResponse, !(200..<300).contains(http.statusCode) {
                throw LoadError.badStatus(http.statusCode)
            }
            let words = WordList.parse(String(decoding: data, as: UTF8.self))
            guard !words.isEmpty else { throw LoadError.noWords }

            // Keep the student's place when the list hasn't changed.
            if words != deck.words {
                deck = WordDeck(words: words)
            }
            defaults.set(words, forKey: Self.savedWordsKey)
            defaults.set(url.absoluteString, forKey: Self.savedURLKey)
            status = .loaded
            Analytics.wordListLoaded(wordCount: words.count)
        } catch {
            status = .failed((error as? LoadError)?.message ?? error.localizedDescription)
            Analytics.wordListFailed(reason: (error as? LoadError)?.analyticsReason ?? "network")
        }
    }

    private enum LoadError: Error {
        case badStatus(Int)
        case noWords

        var analyticsReason: String {
            switch self {
            case .badStatus(let code): "http\(code)"
            case .noWords: "noWords"
            }
        }

        var message: String {
            switch self {
            case .badStatus(404): "The word list wasn't found. Check the link."
            case .badStatus(let code): "The server returned error \(code)."
            case .noWords: "The word list is empty. Put one word on each line."
            }
        }
    }
}
