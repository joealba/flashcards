/** The word list the app loads until a different link is saved in Settings. */
export const DEFAULT_LIST_URL =
  'https://gist.github.com/joealba/efb9c91da76ad1a5d97b8b6ebaabc19d'

/** The link to load at launch: never saved means the built-in list, saved as empty means no list. */
export function startingListURL(saved: string | null): string {
  return saved ?? DEFAULT_LIST_URL
}

/**
 * Turns the text of a word list into words: one per line, blank lines and
 * lines starting with `#` skipped, duplicates (ignoring case) dropped.
 * Invisible characters, common in text copied from web pages, are removed.
 */
export function parseWordList(text: string): string[] {
  const seen = new Set<string>()
  return text
    .split(/[\n\r\v\f\u0085\u2028\u2029]/)
    .map((line) => line.replaceAll('\t', ' ').replace(/[\p{Cc}\p{Cf}]/gu, '').normalize().trim())
    .filter((line) => {
      const key = line.toLowerCase()
      if (!line || line.startsWith('#') || seen.has(key)) return false
      seen.add(key)
      return true
    })
}

/**
 * The URL to download a word list from, or null if `input` isn't an https link.
 * A gist page link (https://gist.github.com/<user>/<id>) becomes the link to
 * its latest raw text, so editing the gist updates the app.
 */
export function rawListURL(input: string): string | null {
  let url: URL
  try {
    url = new URL(input.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null

  url.hash = ''
  if (url.hostname === 'gist.github.com') {
    const parts = url.pathname.split('/').filter(Boolean)
    if (parts.length === 2) {
      return `https://gist.githubusercontent.com/${parts[0]}/${parts[1]}/raw`
    }
  }
  return url.href
}
