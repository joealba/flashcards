/** Text storage that never throws, so a full or blocked localStorage can't stop practice. */
export interface SafeStorage {
  get(key: string): string | null
  set(key: string, value: string): void
  remove(key: string): void
}

/** Uses localStorage, or memory (until the page closes) if the browser blocks it. */
export function safeStorage(open: () => Storage = () => localStorage): SafeStorage {
  let storage: Storage
  try {
    storage = open()
  } catch {
    const items = new Map<string, string>()
    return {
      get: (key) => items.get(key) ?? null,
      set: (key, value) => void items.set(key, value),
      remove: (key) => void items.delete(key),
    }
  }
  return {
    get: (key) => storage.getItem(key),
    set(key, value) {
      try {
        storage.setItem(key, value)
      } catch {
        // Storage is full: the old value stays, and the app carries on without saving.
      }
    },
    remove: (key) => storage.removeItem(key),
  }
}
