import { expect, it } from 'vitest'
import { safeStorage } from './storage'

it('falls back to memory when the browser blocks storage', () => {
  const storage = safeStorage(() => {
    throw new DOMException('Blocked', 'SecurityError')
  })
  storage.set('a', '1')
  expect(storage.get('a')).toBe('1')
  storage.remove('a')
  expect(storage.get('a')).toBeNull()
})

it('keeps the old value when storage is full', () => {
  const full = {
    getItem: () => 'old',
    setItem() {
      throw new DOMException('Full', 'QuotaExceededError')
    },
  } as unknown as Storage
  const storage = safeStorage(() => full)
  expect(() => storage.set('a', 'new')).not.toThrow()
  expect(storage.get('a')).toBe('old')
})
