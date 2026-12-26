/**
 * Shows every word once in random order, then reshuffles and starts another round.
 * A new round never opens with the word that ended the previous one (unless it's the only word).
 */
export class WordDeck {
  readonly words: readonly string[]
  #order: string[]
  #position = 0
  #round = 1

  constructor(words: readonly string[]) {
    this.words = words
    this.#order = shuffled(words)
  }

  get isEmpty(): boolean {
    return this.words.length === 0
  }
  get count(): number {
    return this.words.length
  }
  get position(): number {
    return this.#position
  }
  get round(): number {
    return this.#round
  }
  get current(): string | undefined {
    return this.#order[this.#position]
  }

  advance(): void {
    if (this.isEmpty) return
    this.#position += 1
    if (this.#position < this.#order.length) return

    const previous = this.#order.at(-1)
    this.#order = shuffled(this.words)
    this.#position = 0
    this.#round += 1
    if (this.#order.length > 1 && this.#order[0] === previous) {
      swap(this.#order, 0, randomInt(1, this.#order.length))
    }
  }
}

/** A random integer from `min` up to, but not including, `max`. */
function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min))
}

function swap(items: string[], a: number, b: number): void {
  ;[items[a], items[b]] = [items[b]!, items[a]!]
}

function shuffled(words: readonly string[]): string[] {
  const result = [...words]
  for (let i = result.length - 1; i > 0; i--) swap(result, i, randomInt(0, i + 1))
  return result
}
