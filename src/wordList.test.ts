import { describe, expect, it, test } from 'vitest'
import { DEFAULT_LIST_URL, parseWordList, rawListURL, startingListURL } from './wordList'

describe('parseWordList', () => {
  test.each([
    ['keeps one word per line in order', 'frighten\ncivilize\ndiversify', ['frighten', 'civilize', 'diversify']],
    ['trims spaces and handles Windows line endings', '  sweeten \r\n\tvisualize\t\r\n', ['sweeten', 'visualize']],
    ['skips blank and comment lines', '# Week 12\n\nsimplify\n   \n# more\nharmonize\n', ['simplify', 'harmonize']],
    ['drops duplicates ignoring case and keeps the first spelling', 'Apple\napple\nAPPLE\nbanana', ['Apple', 'banana']],
    ['strips a byte order mark', '\uFEFFsummarize\ncapitalize', ['summarize', 'capitalize']],
    ['removes invisible characters', '\u200B\nc\u200Bat\ncat\n\u200B# note\n\u202Edog', ['cat', 'dog']],
    ['treats a tab inside an entry as a space', 'ice\tcream', ['ice cream']],
    ['keeps multi-word entries', 'ice cream\nall right', ['ice cream', 'all right']],
    ['finds no words in empty text', '', []],
    ['finds no words when there are only comments', '# only a comment\n\n', []],
  ])('%s', (_name, text, words) => {
    expect(parseWordList(text)).toEqual(words)
  })
})

describe('rawListURL', () => {
  it('turns a gist page link into its latest raw link', () => {
    expect(rawListURL('https://gist.github.com/alice/abc123')).toBe(
      'https://gist.githubusercontent.com/alice/abc123/raw',
    )
  })

  it('ignores a gist file anchor and whitespace', () => {
    expect(rawListURL('  https://gist.github.com/alice/abc123#file-words-txt \n')).toBe(
      'https://gist.githubusercontent.com/alice/abc123/raw',
    )
  })

  test.each([
    'https://gist.githubusercontent.com/alice/abc123/raw/words.txt',
    'https://gist.github.com/alice/abc123/raw/words.txt',
    'https://example.com/list.txt?id=7',
  ])('uses %s as is', (link) => {
    expect(rawListURL(link)).toBe(link)
  })

  it('drops the anchor but keeps the query', () => {
    expect(rawListURL('https://example.com/l?id=7#x')).toBe('https://example.com/l?id=7')
  })

  test.each(['http://example.com/list.txt', 'not a link', '', 'ftp://example.com/x', 'https://'])(
    'rejects %j',
    (link) => {
      expect(rawListURL(link)).toBeNull()
    },
  )
})

test.each([
  [null, DEFAULT_LIST_URL],
  ['', ''],
  ['https://example.com/a.txt', 'https://example.com/a.txt'],
])('startingListURL turns a saved link of %j into %j', (saved, link) => {
  expect(startingListURL(saved)).toBe(link)
})
