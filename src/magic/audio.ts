/**
 * Музыка для /magic. Всё синтезируется Web Audio API — никаких файлов,
 * поэтому нет проблем с авторскими правами.
 */

let context: AudioContext | null = null

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!context) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    context = new Ctor()
  }
  if (context.state === 'suspended') void context.resume()
  return context
}

/** Короткий «тик» при кручении сундука, с нарастающей высотой. */
export function playTick(step: number): void {
  const ctx = ensureContext()
  if (!ctx) return
  const start = ctx.currentTime
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = 'square'
  oscillator.frequency.value = 380 + step * 55
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09)
  oscillator.connect(gain)
  gain.connect(ctx.destination)
  oscillator.start(start)
  oscillator.stop(start + 0.1)
}

/** Вспышка в момент «взрыва» ящика. */
export function playBurst(): void {
  const ctx = ensureContext()
  if (!ctx) return
  const start = ctx.currentTime
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.35), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
  }
  const noise = ctx.createBufferSource()
  noise.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = 500
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.5, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35)
  noise.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  noise.start(start)
  noise.stop(start + 0.4)
}

/** «Вжух» пока силуэт крутится. */
export function playSpin(): void {
  const ctx = ensureContext()
  if (!ctx) return
  const start = ctx.currentTime
  const oscillator = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  oscillator.type = 'sawtooth'
  oscillator.frequency.setValueAtTime(150, start)
  oscillator.frequency.exponentialRampToValueAtTime(900, start + 1.9)
  filter.type = 'lowpass'
  filter.frequency.value = 1600
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.08, start + 0.15)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.0)
  oscillator.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  oscillator.start(start)
  oscillator.stop(start + 2.05)
}

/** Фанфары при выпадении бойца: арпеджио-взлёт + аккорд + «бум». */
export function playReveal(): void {
  const ctx = ensureContext()
  if (!ctx) return
  const now = ctx.currentTime

  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((frequency, index) => {
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    const start = now + index * 0.09
    oscillator.type = 'triangle'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5)
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.55)
  })

  const chord = [130.81, 196.0, 261.63, 392.0]
  chord.forEach((frequency) => {
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    const start = now + 0.4
    oscillator.type = 'sawtooth'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.09, start + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.6)
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + 1.7)
  })

  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2
  }
  const noise = ctx.createBufferSource()
  noise.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 900
  const gain = ctx.createGain()
  const start = now + 0.4
  gain.gain.setValueAtTime(0.35, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5)
  noise.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  noise.start(start)
  noise.stop(start + 0.55)
}
