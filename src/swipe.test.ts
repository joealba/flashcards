import { expect, it } from 'vitest'
import { cardOffset, isSwipeLeft, releaseVelocity } from './swipe'

it('follows the finger left and resists going right', () => {
  expect(cardOffset(-80)).toBe(-80)
  expect(cardOffset(80)).toBe(20)
})

it('counts a drag past a quarter of the card, or a quick flick, as a swipe', () => {
  expect(isSwipeLeft(-101, 0, 400)).toBe(true)
  expect(isSwipeLeft(-99, 0, 400)).toBe(false)
  expect(isSwipeLeft(-30, -1, 400)).toBe(true)
  expect(isSwipeLeft(200, 0, 400)).toBe(false)
  expect(isSwipeLeft(-150, 0, 800)).toBe(false)
  expect(isSwipeLeft(-10, -0.3, 400)).toBe(false)
  expect(isSwipeLeft(-120, 1, 400)).toBe(true)
})

it('ignores the speed of a finger that paused before lifting', () => {
  expect(releaseVelocity(-2, 16)).toBe(-2)
  expect(releaseVelocity(-2, 150)).toBe(0)
})
