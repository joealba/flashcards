import Testing
import SpellingCore

struct WordDeckTests {
    private let words = ["frighten", "civilize", "diversify", "sweeten", "visualize"]

    /// Advances through `rounds` full rounds and returns the words shown, grouped by round.
    private func play(_ deck: inout WordDeck, rounds: Int) -> [[String]] {
        (0..<rounds).map { _ in
            (0..<deck.count).map { _ in
                defer { deck.advance() }
                return deck.current!
            }
        }
    }

    @Test func startsAtFirstWordOfFirstRound() {
        let deck = WordDeck(words: words)
        #expect(deck.position == 0)
        #expect(deck.round == 1)
        #expect(deck.count == words.count)
        #expect(deck.current.map(words.contains) == true)
    }

    @Test(arguments: 1...50)
    func everyRoundShowsEachWordExactlyOnce(_ attempt: Int) {
        var deck = WordDeck(words: words)
        for round in play(&deck, rounds: 3) {
            #expect(round.sorted() == words.sorted())
        }
        #expect(deck.round == 4)
        #expect(deck.position == 0)
    }

    @Test(arguments: 1...50)
    func newRoundNeverStartsWithThePreviousLastWord(_ attempt: Int) {
        var deck = WordDeck(words: ["a", "b"])
        let rounds = play(&deck, rounds: 10)
        for (previous, next) in zip(rounds, rounds.dropFirst()) {
            #expect(previous.last != next.first)
        }
    }

    @Test func singleWordKeepsLooping() {
        var deck = WordDeck(words: ["solo"])
        for _ in 0..<5 {
            #expect(deck.current == "solo")
            deck.advance()
        }
        #expect(deck.round == 6)
    }

    @Test func emptyDeckIsSafe() {
        var deck = WordDeck(words: [])
        #expect(deck.isEmpty)
        #expect(deck.current == nil)
        deck.advance()
        #expect(deck.current == nil)
        #expect(deck.round == 1)
    }
}
