import { canSpeak, isSpeechBlocked, speak, stopSpeaking } from './speaker'
import { safeStorage } from './storage'
import { watchSwipes } from './swipe'
import { rawListURL, startingListURL } from './wordList'
import { WordStore } from './wordStore'

const LIST_URL_KEY = 'wordListURL'
const QUIZ_MODE_KEY = 'quizMode'
const MAX_WORD_PX = 64
const MIN_WORD_PX = 16

function element<T extends HTMLElement = HTMLElement>(id: string): T {
  const found = document.getElementById(id)
  if (!found) throw new Error(`Missing #${id}`)
  return found as T
}

const stage = element('stage')
const card = element<HTMLButtonElement>('card')
const word = element('word')
const cover = element('cover')
const quizSwitch = element<HTMLInputElement>('quiz-mode')
const reload = element<HTMLButtonElement>('reload')
const settings = element<HTMLDialogElement>('settings')
const urlField = element<HTMLInputElement>('list-url')
const saveSettings = element<HTMLButtonElement>('save-settings')

const storage = safeStorage()
const store = new WordStore(storage)
let listURL = startingListURL(storage.get(LIST_URL_KEY))
let quizMode = canSpeak() && storage.get(QUIZ_MODE_KEY) === 'true'
let isRevealed = false
/** The browser wouldn't let this quiz word play yet, so the first tap has to play it. */
let isWaitingToSpeak = false
let shownDeck = store.deck

// Rendering

function render(): void {
  const { deck, status } = store
  const hasWords = !deck.isEmpty
  const failure = status.kind === 'failed' ? status.message : ''
  const isWordHidden = quizMode && !isRevealed

  element('flashcards').hidden = !hasWords
  element('loading').hidden = hasWords || status.kind !== 'loading'
  element('failed').hidden = hasWords || !failure
  element('empty').hidden = hasWords || status.kind !== 'idle'
  element('failed-message').textContent = failure
  element('notice').textContent =
    hasWords && failure ? `Couldn't update the list, so using the saved one. ${failure}` : ''
  reload.disabled = !listURL || status.kind === 'loading'
  if (!hasWords) return

  quizSwitch.checked = quizMode
  // The hidden word stays out of the page, so a screen reader can't give it away.
  word.textContent = isWordHidden ? '' : (deck.current ?? '')
  word.hidden = isWordHidden
  cover.hidden = !isWordHidden
  element('cover-text').textContent = isWaitingToSpeak
    ? 'Tap to hear the word'
    : 'Spell it, then tap to check'
  element('say-label').textContent = quizMode && !isWaitingToSpeak ? 'Say it again' : 'Say the word'
  element('progress').textContent =
    `Word ${deck.position + 1} of ${deck.count}` + (deck.round > 1 ? ` · Round ${deck.round}` : '')
  element('progress-bar').style.width = `${((deck.position + 1) / deck.count) * 100}%`
  element('hint').textContent = isWaitingToSpeak
    ? 'Tap the card to hear the word'
    : isWordHidden
      ? 'Tap the card to see the word'
      : 'Swipe left for the next word'
  fitWord()
}

/** Shrinks a long word to fit the card on one line. */
function fitWord(): void {
  if (word.hidden) return
  let size = MAX_WORD_PX
  word.style.fontSize = `${size}px`
  if (word.scrollWidth <= word.clientWidth) return
  // Letter widths don't scale exactly with font size, so step down from the estimate.
  size = Math.ceil((size * word.clientWidth) / word.scrollWidth)
  do {
    word.style.fontSize = `${Math.max(MIN_WORD_PX, size)}px`
    size -= 1
  } while (size >= MIN_WORD_PX && word.scrollWidth > word.clientWidth)
}

// Practice

function speakCurrentWord(): void {
  if (store.deck.current) speak(store.deck.current)
  if (isWaitingToSpeak) {
    isWaitingToSpeak = false
    render()
  }
}

/** In quiz mode, hides the current word and reads it aloud. */
function startCard(): void {
  isRevealed = false
  isWaitingToSpeak = quizMode && isSpeechBlocked()
  render()
  if (quizMode && !isWaitingToSpeak) speakCurrentWord()
}

function tapCard(): void {
  if (isWaitingToSpeak) speakCurrentWord()
  else revealWord()
}

function revealWord(): void {
  if (!quizMode || isRevealed) return
  isRevealed = true
  render()
  if (!prefersReducedMotion()) {
    word.animate([{ transform: 'scale(0.7)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], 250)
  }
}

function nextWord(): void {
  stopSpeaking()
  const outgoing = card.cloneNode(true) as HTMLElement
  const from = card.style.transform || 'none'
  store.deck.advance()
  moveCard(0)
  startCard()
  navigator.vibrate?.(10)
  slideCards(outgoing, from)
}

function moveCard(offset: number): void {
  card.style.transform = offset ? `translateX(${offset}px) rotate(${offset / 30}deg)` : ''
}

function prefersReducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches
}

function slideCards(outgoing: HTMLElement, from: string): void {
  stage.querySelector('.outgoing')?.remove()
  if (prefersReducedMotion()) return
  outgoing.className = 'outgoing'
  outgoing.inert = true
  for (const node of [outgoing, ...outgoing.querySelectorAll('[id]')]) node.removeAttribute('id')
  stage.append(outgoing)

  const timing = { duration: 300, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
  outgoing
    .animate([{ transform: from }, { transform: 'translateX(-100vw)' }], timing)
    .addEventListener('finish', () => outgoing.remove())
  card.animate([{ transform: 'translateX(100vw)' }, { transform: 'none' }], timing)
}

function loadList(): void {
  if (listURL) void store.load(listURL)
  else store.clear()
}

store.onChange = () => {
  if (store.deck === shownDeck) {
    render()
  } else {
    shownDeck = store.deck
    stopSpeaking()
    startCard()
  }
}

watchSwipes(card, {
  onDrag: moveCard,
  onSwipeLeft: nextWord,
  onCancel() {
    const from = card.style.transform || 'none'
    moveCard(0)
    card.animate([{ transform: from }, { transform: 'none' }], { duration: 200, easing: 'ease-out' })
  },
})
card.addEventListener('click', tapCard)
element('next').addEventListener('click', nextWord)
element('say').addEventListener('click', speakCurrentWord)
reload.addEventListener('click', loadList)
element('retry').addEventListener('click', loadList)
quizSwitch.addEventListener('change', () => {
  quizMode = quizSwitch.checked
  storage.set(QUIZ_MODE_KEY, String(quizMode))
  startCard()
})
document.addEventListener('keydown', (event) => {
  // With a modifier it's a browser shortcut, such as Forward.
  if (event.key !== 'ArrowRight' || event.repeat || event.metaKey || event.altKey || event.ctrlKey) return
  if (!settings.open && !store.deck.isEmpty) nextWord()
})
new ResizeObserver(fitWord).observe(stage)

// Settings

function checkDraft(): void {
  const draft = urlField.value.trim()
  const isValid = !draft || rawListURL(draft) !== null
  element('url-error').textContent = isValid ? '' : 'The link must start with https://'
  saveSettings.disabled = !isValid
}

for (const button of document.querySelectorAll('.open-settings')) {
  button.addEventListener('click', () => {
    urlField.value = listURL
    checkDraft()
    settings.showModal()
  })
}
urlField.addEventListener('input', checkDraft)
element('cancel-settings').addEventListener('click', () => settings.close())
settings.querySelector('form')?.addEventListener('submit', () => {
  const draft = urlField.value.trim()
  if (draft === listURL) return
  listURL = draft
  storage.set(LIST_URL_KEY, listURL)
  loadList()
})

if (!canSpeak()) {
  document.querySelector<HTMLElement>('.quiz-switch')!.hidden = true
  element('say').hidden = true
}
startCard()
loadList()
