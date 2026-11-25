/// Shows every word once in random order, then reshuffles and starts another round.
/// A new round never opens with the word that ended the previous one.
public struct WordDeck {
    public let words: [String]
    private var order: [String] = []
    public private(set) var position = 0
    public private(set) var round = 1

    public init(words: [String]) {
        self.words = words
        reshuffle(avoidingFirst: nil)
    }

    public var isEmpty: Bool { words.isEmpty }
    public var count: Int { words.count }
    public var current: String? { order.indices.contains(position) ? order[position] : nil }

    public mutating func advance() {
        guard !words.isEmpty else { return }
        position += 1
        if position >= order.count {
            round += 1
            reshuffle(avoidingFirst: order.last)
        }
    }

    private mutating func reshuffle(avoidingFirst previous: String?) {
        order = words.shuffled()
        position = 0
        if order.count > 1, let previous, order[0] == previous {
            order.swapAt(0, Int.random(in: 1..<order.count))
        }
    }
}
