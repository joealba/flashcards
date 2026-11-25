/// Shows every word once in random order, then reshuffles and starts another round.
/// A new round never opens with the word that ended the previous one.
struct WordDeck {
    let words: [String]
    private var order: [String] = []
    private(set) var position = 0
    private(set) var round = 1

    init(words: [String]) {
        self.words = words
        reshuffle(avoidingFirst: nil)
    }

    var isEmpty: Bool { words.isEmpty }
    var count: Int { words.count }
    var current: String? { order.indices.contains(position) ? order[position] : nil }

    mutating func advance() {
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
