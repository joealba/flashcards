import { afterEach, beforeEach, expect, it, test, vi } from 'vitest'
import type { SafeStorage } from './storage'
import { WordStore } from './wordStore'

const LINK = 'https://example.com/a.txt'
const OTHER_LINK = 'https://example.com/b.txt'

const fetchMock = vi.fn<typeof fetch>()
let items: Map<string, string>
let storage: SafeStorage

beforeEach(() => {
  items = new Map()
  storage = {
    get: (key) => items.get(key) ?? null,
    set: (key, value) => void items.set(key, value),
    remove: (key) => void items.delete(key),
  }
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('navigator', { onLine: true })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const respond = (text: string, init?: ResponseInit) => fetchMock.mockResolvedValueOnce(new Response(text, init))
const failToConnect = () => fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
/** Like a real slow download: nothing arrives, and it rejects once it's cancelled. */
const stall = () =>
  fetchMock.mockImplementationOnce(
    (_url, init) =>
      new Promise((_resolve, reject) => {
        init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason))
      }),
  )

async function loadedStore(text = 'one\ntwo\nthree'): Promise<WordStore> {
  respond(text)
  const store = new WordStore(storage)
  await store.load(LINK)
  return store
}

it('downloads a fresh copy from the raw link of a gist', async () => {
  respond('one')
  await new WordStore(storage).load('https://gist.github.com/alice/abc123')
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
    'https://gist.githubusercontent.com/alice/abc123/raw',
    expect.objectContaining({ cache: 'no-store', credentials: 'omit' }),
  )
})

it('saves the list for the next visit', async () => {
  await loadedStore()
  expect(new WordStore(storage).deck.words).toEqual(['one', 'two', 'three'])
})

it('reports each change of status', async () => {
  const store = new WordStore(storage)
  const seen: string[] = []
  store.onChange = () => seen.push(store.status.kind)
  respond('one')
  await store.load(LINK)
  await store.load('nope')
  store.clear()
  expect(seen).toEqual(['loading', 'loaded', 'failed', 'idle'])
})

it("keeps the student's place when the list hasn't changed", async () => {
  const store = await loadedStore()
  store.deck.advance()
  const deck = store.deck
  respond('one\ntwo\nthree')
  await store.load(LINK)
  expect(store.deck).toBe(deck)
  expect(store.deck.position).toBe(1)
})

test.each([
  ['a changed word', 'one\ntwo\nfour'],
  ['a removed word', 'one\ntwo'],
  ['an added word', 'one\ntwo\nthree\nfour'],
  ['a new order', 'three\ntwo\none'],
])('starts over for %s', async (_name, text) => {
  const store = await loadedStore()
  respond(text)
  await store.load(LINK)
  expect(store.deck.words).toEqual(text.split('\n'))
})

it('keeps the list when an update fails', async () => {
  const store = await loadedStore()
  const deck = store.deck
  failToConnect()
  await store.load(LINK)
  expect(store.deck).toBe(deck)
  expect(store.status).toEqual({
    kind: 'failed',
    message: "Couldn't reach the word list. Check your internet and the link.",
  })
})

it('keeps the list on a failed update even if it could not be saved', async () => {
  storage.set = () => {}
  const store = await loadedStore()
  failToConnect()
  await store.load(LINK)
  expect(store.deck.count).toBe(3)
})

it("doesn't show the old list for a new link that fails, but brings it back with its link", async () => {
  const store = await loadedStore()
  failToConnect()
  await store.load(OTHER_LINK)
  expect(store.deck.isEmpty).toBe(true)
  failToConnect()
  await store.load(LINK)
  expect(store.deck.words).toEqual(['one', 'two', 'three'])
})

it("doesn't save a huge list", async () => {
  const store = await loadedStore('a'.repeat(100_001))
  expect(store.deck.count).toBe(1)
  expect(items.size).toBe(0)
})

test.each<[string, string, ResponseInit | undefined]>([
  ['The word list is empty. Put one word on each line.', '# nothing yet', undefined],
  ["The word list wasn't found. Check the link.", '', { status: 404 }],
  ['The server returned error 500.', '', { status: 500 }],
  ['That link opens a web page, not a word list.', '<html>', { headers: { 'content-type': 'text/html; charset=utf-8' } }],
])('fails with "%s"', async (message, body, init) => {
  respond(body, init)
  const store = new WordStore(storage)
  await store.load(LINK)
  expect(store.status).toEqual({ kind: 'failed', message })
})

it("says so when the device is offline", async () => {
  vi.stubGlobal('navigator', { onLine: false })
  failToConnect()
  const store = new WordStore(storage)
  await store.load(LINK)
  expect(store.status).toEqual({ kind: 'failed', message: "You're offline." })
})

it('ignores a late response once another link is loading', async () => {
  const store = new WordStore(storage)
  let finishSlow!: (response: Response) => void
  fetchMock.mockReturnValueOnce(new Promise((resolve) => (finishSlow = resolve)))
  const slow = store.load(LINK)
  respond('new')
  await store.load(OTHER_LINK)
  finishSlow(new Response('old'))
  await slow
  expect(store.deck.words).toEqual(['new'])
  expect(new WordStore(storage).deck.words).toEqual(['new'])
})

it("cancels the first download when another starts, without reporting it as a failure", async () => {
  const store = new WordStore(storage)
  stall()
  const first = store.load(LINK)
  stall()
  void store.load(OTHER_LINK)
  await first
  expect(store.status).toEqual({ kind: 'loading' })
})

it('stays cleared when a download was under way', async () => {
  const store = await loadedStore()
  let finish!: (response: Response) => void
  fetchMock.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)))
  const load = store.load(LINK)
  store.clear()
  finish(new Response('back again'))
  await load
  expect(store.deck.isEmpty).toBe(true)
  expect(store.status).toEqual({ kind: 'idle' })
  expect(items.size).toBe(0)
})

it('gives up after 15 seconds', async () => {
  vi.useFakeTimers()
  stall()
  const store = new WordStore(storage)
  const load = store.load(LINK)
  await vi.advanceTimersByTimeAsync(14_999)
  expect(store.status).toEqual({ kind: 'loading' })
  await vi.advanceTimersByTimeAsync(1)
  await load
  expect(store.status).toEqual({ kind: 'failed', message: 'The word list took too long to load.' })
})

test.each(['{oops', 'null', '[1,2]', '{"url":"x","words":[1]}', '{"words":["a"]}'])(
  'starts empty when the saved list is %s',
  (saved) => {
    items.set('savedList', saved)
    expect(new WordStore(storage).deck.isEmpty).toBe(true)
  },
)
