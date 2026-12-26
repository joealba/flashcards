import { expect, it } from 'vitest'
import { WordDeck } from './wordDeck'

const words = ['frighten', 'civilize', 'diversify', 'sweeten', 'visualize']

/** Advances through `rounds` full rounds and returns the words shown, grouped by round. */
function play(deck: WordDeck, rounds: number): string[][] {
  return Array.from({ length: rounds }, () =>
    Array.from({ length: deck.count }, () => {
      const word = deck.current!
      deck.advance()
      return word
    }),
  )
}

it('starts at the first word of the first round', () => {
  const deck = new WordDeck(words)
  expect(deck).toMatchObject({ position: 0, round: 1, count: words.length })
  expect(words).toContain(deck.current)
})

it('shows each word exactly once every round', () => {
  for (let attempt = 0; attempt < 50; attempt++) {
    const deck = new WordDeck(words)
    for (const round of play(deck, 3)) expect(round.toSorted()).toEqual(words.toSorted())
    expect(deck).toMatchObject({ position: 0, round: 4 })
  }
})

it('never starts a round with the word that ended the last one', () => {
  for (let attempt = 0; attempt < 50; attempt++) {
    const rounds = play(new WordDeck(['a', 'b']), 10)
    for (let i = 1; i < rounds.length; i++) expect(rounds[i]![0]).not.toBe(rounds[i - 1]!.at(-1))
  }
})

it('keeps looping a single word', () => {
  const deck = new WordDeck(['solo'])
  for (let i = 0; i < 5; i++) {
    expect(deck.current).toBe('solo')
    deck.advance()
  }
  expect(deck.round).toBe(6)
})

it('is safe when empty', () => {
  const deck = new WordDeck([])
  deck.advance()
  expect(deck).toMatchObject({ isEmpty: true, current: undefined, round: 1 })
})

it('shuffles every round', () => {
  const many = Array.from({ length: 30 }, (_, i) => `word${i}`)
  const [first, second] = play(new WordDeck(many), 2)
  // The odds of a real shuffle failing this are 1 in 30!.
  expect(first).not.toEqual(many)
  expect(second).not.toEqual(many)
  expect(second).not.toEqual(first)
})
