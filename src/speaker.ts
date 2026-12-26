// Held here because some browsers garbage-collect an utterance while it's playing.
let utterance: SpeechSynthesisUtterance | undefined

export function canSpeak(): boolean {
  return 'speechSynthesis' in window
}

/** Browsers block speech until the student has tapped or typed something on the page. */
export function isSpeechBlocked(): boolean {
  return navigator.userActivation?.hasBeenActive === false
}

/** Reads a word aloud, a little slower than normal speech so it's easy to hear. */
export function speak(word: string): void {
  if (!canSpeak()) return
  // Ask Safari to play even when the silent switch is on, since kids' phones are often muted.
  const { audioSession } = navigator as Navigator & { audioSession?: { type: string } }
  if (audioSession) audioSession.type = 'playback'

  speechSynthesis.cancel()
  utterance = new SpeechSynthesisUtterance(word)
  utterance.lang = 'en-US'
  utterance.voice = onDeviceVoice()
  utterance.rate = 0.85
  speechSynthesis.speak(utterance)
}

export function stopSpeaking(): void {
  if (canSpeak()) speechSynthesis.cancel()
}

/**
 * The device's own standard US English voice, or null to let the browser choose.
 * Only a default voice will do: the full list has novelty voices that are hard to understand.
 */
function onDeviceVoice(): SpeechSynthesisVoice | null {
  return (
    speechSynthesis
      .getVoices()
      .find((voice) => voice.default && voice.localService && /^en[-_]US$/i.test(voice.lang)) ?? null
  )
}
