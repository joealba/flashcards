import Foundation

enum WordList {
    /// Put your gist's link here to ship the app with a word list already set up.
    /// It can also be entered or changed on the app's Settings screen.
    /// Example: "https://gist.github.com/<user>/<gist-id>"
    static let defaultURL = "https://gist.github.com/joealba/efb9c91da76ad1a5d97b8b6ebaabc19d"

    /// Turns the text of a word list into words: one per line, blank lines and
    /// lines starting with `#` skipped, duplicates (ignoring case) dropped.
    static func parse(_ text: String) -> [String] {
        let trimSet = CharacterSet.whitespaces.union(CharacterSet(charactersIn: "\u{FEFF}"))
        var seen = Set<String>()
        return text
            .split(whereSeparator: \.isNewline)
            .map { $0.trimmingCharacters(in: trimSet) }
            .filter { !$0.isEmpty && !$0.hasPrefix("#") }
            .filter { seen.insert($0.lowercased()).inserted }
    }

    /// The URL to download a word list from, or nil if `input` isn't an https link.
    /// A gist page link (https://gist.github.com/<user>/<id>) becomes the link to
    /// its latest raw text, so editing the gist updates the app.
    static func rawURL(from input: String) -> URL? {
        let trimmed = input.trimmingCharacters(in: .whitespacesAndNewlines)
        guard var components = URLComponents(string: trimmed),
              components.scheme?.lowercased() == "https",
              let host = components.host?.lowercased(), !host.isEmpty
        else { return nil }

        components.fragment = nil
        if host == "gist.github.com" {
            let parts = components.path.split(separator: "/")
            if parts.count == 2 {
                return URL(string: "https://gist.githubusercontent.com/\(parts[0])/\(parts[1])/raw")
            }
        }
        return components.url
    }
}
