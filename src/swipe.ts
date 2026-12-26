/** How far ahead (in ms) a flick is projected when deciding whether it counts as a swipe. */
const FLICK_MS = 200
/** A finger that rests this long (in ms) before lifting isn't flicking. */
const PAUSE_MS = 100
const DRAG_START_PX = 10

/** The card follows the finger to the left and resists being pulled right. */
export function cardOffset(dx: number): number {
  return dx < 0 ? dx : dx / 4
}

/** Whether a drag of `dx` px, released at `velocity` px/ms, went far enough left. */
export function isSwipeLeft(dx: number, velocity: number, width: number): boolean {
  return Math.min(dx, dx + velocity * FLICK_MS) < -width / 4
}

/** The speed that counts when the finger lifts `idle` ms after it last moved. */
export function releaseVelocity(velocity: number, idle: number): number {
  return idle > PAUSE_MS ? 0 : velocity
}

interface SwipeHandlers {
  onDrag(offset: number): void
  onSwipeLeft(): void
  onCancel(): void
}

/** Watches for left swipes on `element`, and stops a drag from also counting as a tap. */
export function watchSwipes(element: HTMLElement, handlers: SwipeHandlers): void {
  let drag: { id: number; startX: number; x: number; time: number; velocity: number } | undefined
  let moved = false

  element.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return
    moved = false
    drag = { id: event.pointerId, startX: event.clientX, x: event.clientX, time: event.timeStamp, velocity: 0 }
  })

  function cancel(event: PointerEvent): void {
    if (event.pointerId !== drag?.id) return
    drag = undefined
    if (moved) handlers.onCancel()
  }

  element.addEventListener('pointermove', (event) => {
    if (event.pointerId !== drag?.id) return
    // The mouse button was released somewhere outside the card.
    if (event.buttons === 0) return cancel(event)
    const elapsed = event.timeStamp - drag.time
    if (elapsed > 0) drag.velocity = (event.clientX - drag.x) / elapsed
    drag.x = event.clientX
    drag.time = event.timeStamp

    const dx = drag.x - drag.startX
    if (!moved && Math.abs(dx) < DRAG_START_PX) return
    if (!moved) {
      moved = true
      element.setPointerCapture(drag.id)
    }
    handlers.onDrag(cardOffset(dx))
  })

  element.addEventListener('pointerup', (event) => {
    if (event.pointerId !== drag?.id) return
    const dx = event.clientX - drag.startX
    const velocity = releaseVelocity(drag.velocity, event.timeStamp - drag.time)
    drag = undefined
    if (!moved) return
    if (isSwipeLeft(dx, velocity, element.clientWidth)) handlers.onSwipeLeft()
    else handlers.onCancel()
  })

  element.addEventListener('pointercancel', cancel)

  element.addEventListener(
    'click',
    (event) => {
      // detail is 0 for clicks from a keyboard or screen reader.
      if (moved && event.detail !== 0) event.stopImmediatePropagation()
      moved = false
    },
    { capture: true },
  )
}
