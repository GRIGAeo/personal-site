import type { Rarity } from '../content/magic.deck'

let context: AudioContext | undefined

function openAudio(): AudioContext | undefined {
  const Audio = window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Audio) return undefined

  try {
    context ??= new Audio()
    if (context.state === 'suspended') void context.resume().catch(() => undefined)
    return context
  } catch {
    return undefined
  }
}

function tone(
  ctx: AudioContext,
  time: number,
  note: number,
  length: number,
  volume: number,
  wave: OscillatorType,
  endNote = note,
): void {
  const oscillator = ctx.createOscillator()
  const envelope = ctx.createGain()
  oscillator.type = wave
  oscillator.frequency.setValueAtTime(440 * 2 ** ((note - 69) / 12), time)
  oscillator.frequency.exponentialRampToValueAtTime(440 * 2 ** ((endNote - 69) / 12), time + length)
  envelope.gain.setValueAtTime(0.0001, time)
  envelope.gain.exponentialRampToValueAtTime(volume, time + 0.012)
  envelope.gain.exponentialRampToValueAtTime(0.0001, time + length)
  oscillator.connect(envelope).connect(ctx.destination)
  oscillator.start(time)
  oscillator.stop(time + length)
}

function strike(ctx: AudioContext, time: number, length: number, volume: number): void {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3
  }
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = buffer
  filter.type = 'bandpass'
  filter.frequency.value = 1400
  gain.gain.value = volume
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start(time)
}

/** Ритмический разгон, удар крышки и подъём к раскрытию. */
export function playOpening(shake: number, spin: number): void {
  const ctx = openAudio()
  if (!ctx) return

  const now = ctx.currentTime
  const accents = shake < 1 ? [0, .62] : [0, .25, .48, .64, .75, .84, .91, .96]
  accents.forEach((offset, index) => {
    const time = now + offset * shake
    tone(ctx, time, 42 + index * 2, .085, .2, 'triangle', 30 + index)
    strike(ctx, time, .09, .12)
  })

  const turn = now + shake
  strike(ctx, turn, .23, .42)
  tone(ctx, turn, 43, .22, .19, 'sine', 25)

  const lead = spin < 1 ? [65, 72] : [53, 60, 63, 67, 65, 70, 72, 75]
  const beat = spin / (lead.length + 1)
  lead.forEach((note, index) => {
    const time = turn + (index + 1) * beat
    tone(ctx, time, note, beat * .88, .065, 'triangle')
    tone(ctx, time, note - 12, beat * .7, .045, 'sine')
  })
  tone(ctx, turn, 38, spin * .92, .055, 'triangle', 55)
}

/** Короткая оригинальная фанфара с отдельным акцентом для каждой редкости. */
export function playReveal(rarity: Rarity): void {
  const ctx = context
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const phrase = {
    rare: [65, 69, 72, 77],
    epic: [65, 68, 75, 77],
    mythic: [67, 70, 74, 82],
    legendary: [70, 74, 77, 86],
  }[rarity]

  strike(ctx, now, .33, .38)
  tone(ctx, now, 45, .32, .23, 'sine', 27)
  phrase.forEach((note, index) => {
    const time = now + index * .125
    const length = index === 3 ? .73 : .22
    tone(ctx, time, note, length, .13, 'triangle')
    tone(ctx, time, note + 12, length * .85, .035, 'sawtooth')
  })
  for (const note of phrase.slice(0, 3)) {
    tone(ctx, now + .375, note - 12, .68, .065, 'triangle')
  }

  if (rarity === 'legendary') {
    tone(ctx, now + .61, 89, .45, .065, 'sine')
  }
}
