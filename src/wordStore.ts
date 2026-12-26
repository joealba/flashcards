import { safeStorage, type SafeStorage } from './storage'
import { WordDeck } from './wordDeck'
import { parseWordList, rawListURL } from './wordList'

export type Status =
  | { kind: 'idle' | 'loading' | 'loaded' }
  | { kind: 'failed'; message: string }

const SAVED_LIST_KEY = 'savedList'
/** Lists longer than this (in characters) aren't saved, so they can't fill the browser's storage. */
const MAX_SAVED_LENGTH = 100_000
const TIMEOUT_MS = 15_000

class LoadError extends Error {}

interface SavedList {
  url: string
  words: string[]
}

/** Downloads the word list and keeps a saved copy so studying works offline. */
export class WordStore {
  /** Stays the same object when a reload brings the same words, so the student keeps their place. */
  deck: WordDeck
  status: Status = { kind: 'idle' }
  onChange: () => void = () => {}

  #storage: SafeStorage
  #deckURL: string | undefined
  #request: AbortController | undefined

  constructor(storage: SafeStorage = safeStorage()) {
    this.#storage = storage
    const saved = readSavedList(storage)
    this.deck = new WordDeck(saved?.words ?? [])
    this.#deckURL = saved?.url
  }

  clear(): void {
    this.#request?.abort()
    this.#request = undefined
    this.deck = new WordDeck([])
    this.#deckURL = undefined
    this.#storage.remove(SAVED_LIST_KEY)
    this.#setStatus({ kind: 'idle' })
  }

  async load(link: string): Promise<void> {
    this.#request?.abort()
    const request = new AbortController()
    this.#request = request

    const url = rawListURL(link)
    if (!url) {
      this.#setStatus({ kind: 'failed', message: "That doesn't look like a valid https:// link." })
      return
    }
    // Words from a different link aren't a stand-in for this one, but its saved copy is.
    if (this.#deckURL !== url) {
      const saved = readSavedList(this.#storage)
      this.deck = new WordDeck(saved?.url === url ? saved.words : [])
      this.#deckURL = url
    }
    this.#setStatus({ kind: 'loading' })

    const timeout = setTimeout(() => request.abort(), TIMEOUT_MS)
    let status: Status
    try {
      const words = await download(url, request.signal)
      if (this.#request !== request) return // a newer load took over
      if (!sameWords(words, this.deck.words)) {
        this.deck = new WordDeck(words)
      }
      this.#save({ url, words })
      status = { kind: 'loaded' }
    } catch (error) {
      if (this.#request !== request) return
      status = { kind: 'failed', message: describe(error, request.signal.aborted) }
    } finally {
      clearTimeout(timeout)
    }
    this.#setStatus(status)
  }

  #save(list: SavedList): void {
    const text = JSON.stringify(list)
    if (text.length <= MAX_SAVED_LENGTH) this.#storage.set(SAVED_LIST_KEY, text)
  }

  #setStatus(status: Status): void {
    this.status = status
    this.onChange()
  }
}

async function download(url: string, signal: AbortSignal): Promise<string[]> {
  const response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal })
  if (response.status === 404) {
    throw new LoadError("The word list wasn't found. Check the link.")
  }
  if (!response.ok) {
    throw new LoadError(`The server returned error ${response.status}.`)
  }
  if (response.headers.get('content-type')?.includes('text/html')) {
    throw new LoadError('That link opens a web page, not a word list.')
  }
  const words = parseWordList(await response.text())
  if (words.length === 0) {
    throw new LoadError('The word list is empty. Put one word on each line.')
  }
  return words
}

function describe(error: unknown, timedOut: boolean): string {
  if (error instanceof LoadError) return error.message
  if (timedOut) return 'The word list took too long to load.'
  if (!navigator.onLine) return "You're offline."
  // Browsers report no connection and a site that blocks other apps the same way.
  return "Couldn't reach the word list. Check your internet and the link."
}

function sameWords(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((word, i) => word === b[i])
}

function readSavedList(storage: SafeStorage): SavedList | undefined {
  try {
    const saved = JSON.parse(storage.get(SAVED_LIST_KEY) ?? 'null') as Partial<SavedList> | null
    if (
      typeof saved?.url === 'string' &&
      Array.isArray(saved.words) &&
      saved.words.every((word) => typeof word === 'string')
    ) {
      return { url: saved.url, words: saved.words }
    }
  } catch {
    // Unreadable copy: start empty and download again.
  }
  return undefined
}
