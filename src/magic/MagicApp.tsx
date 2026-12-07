import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from 'motion/react'
import { SiteControls } from '../components/SiteControls'
import { playOpening, playReveal } from './audio'
import { BrawlerCard } from './BrawlerCard'
import { BrawlerPortrait } from './BrawlerPortrait'
import { Chest } from './Chest'
import { Confetti } from './Confetti'
import { LockScreen } from './LockScreen'
import { rollRandom, userBrawler } from './roll'
import type { Player } from './roll'
import type { Brawler } from '../content/magic.deck'
import './magic.css'

type Phase = 'loading' | 'locked' | 'ready' | 'opening' | 'spinning' | 'reveal'

const KONAMI = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
]

export function MagicApp() {
  const { t } = useTranslation()
  const prefersReducedMotion = useReducedMotion()

  const [phase, setPhase] = useState<Phase>('loading')
  const [user, setUser] = useState<Player | null>(null)
  const [error, setError] = useState(false)
  const [brawler, setBrawler] = useState<Brawler | null>(null)
  const [secretDrop, setSecretDrop] = useState(false)

  const openedOnce = useRef(false)
  const opening = useRef(false)
  const timers = useRef<number[]>([])

  const shakeTime = prefersReducedMotion ? 260 : 1350
  const spinTime = prefersReducedMotion ? 240 : 1650

  useEffect(() => {
    document.title = t('meta.title')
  }, [t])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setError(params.get('error') === '1')

    fetch('/api/me', { credentials: 'same-origin' })
      .then((response) => (response.ok ? (response.json() as Promise<{ user: Player | null }>) : null))
      .then((data) => {
        if (data?.user) {
          setUser(data.user)
          setPhase('ready')
        } else {
          setPhase('locked')
        }
      })
      .catch(() => setPhase('locked'))
  }, [])

  const beginOpen = useCallback((secret = false) => {
    if (!user || opening.current) return
    opening.current = true
    const dropped = secret || !openedOnce.current ? userBrawler(user) : rollRandom()
    openedOnce.current = true
    setBrawler(dropped)
    setSecretDrop(secret)
    if (dropped.photo) new Image().src = dropped.photo
    setPhase('opening')
    playOpening(shakeTime / 1000, spinTime / 1000)
    timers.current = [
      window.setTimeout(() => setPhase('spinning'), shakeTime),
      window.setTimeout(() => {
        playReveal(dropped.rarity)
        setPhase('reveal')
      }, shakeTime + spinTime),
    ]
  }, [user, shakeTime, spinTime])

  // Пасхалка: Konami-код -> гарантированный легендарный дроп (сам пользователь).
  useEffect(() => {
    let position = 0
    const onKeyDown = (event: KeyboardEvent) => {
      if (phase !== 'ready') return
      const expected = KONAMI[position]
      if (expected === undefined) return
      if (event.key.toLowerCase() === expected) {
        position += 1
        if (position === KONAMI.length) {
          position = 0
          beginOpen(true)
        }
      } else {
        position = 0
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [beginOpen, phase])

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer))
    },
    [],
  )

  const openAgain = () => {
    opening.current = false
    setSecretDrop(false)
    setBrawler(null)
    setPhase('ready')
  }

  return (
    <div className="bg-magic relative min-h-screen overflow-hidden text-foreground">
      <div aria-hidden="true" className="rays pointer-events-none absolute inset-0 z-0" />

      {phase !== 'loading' && phase !== 'spinning' && (
        <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-5 py-4">
          <a href="/" className="text-sm text-foreground hover:underline">
            ← {t('chest.back')}
          </a>
          <SiteControls />
        </header>
      )}

      {phase === 'loading' && (
        <p className="relative z-10 flex min-h-screen items-center justify-center text-muted">
          …
        </p>
      )}

      {phase === 'locked' && <LockScreen error={error} />}

      {user && (phase === 'ready' || phase === 'opening') && (
        <Chest
          user={{ name: user.name, avatar: user.avatar }}
          opening={phase === 'opening'}
          onOpen={() => beginOpen()}
        />
      )}

      {phase === 'spinning' && brawler && (
        <div aria-hidden="true" className={`spin-stage rarity-${brawler.rarity}`}>
          <div className="reward-rays rays-spin" />
          <div className="spin-ring" />
          <div className="spin-silhouette">
            <BrawlerPortrait brawler={brawler} />
          </div>
        </div>
      )}

      {phase === 'reveal' && brawler && (
        <div className={`reward-stage rarity-${brawler.rarity}`}>
          <div aria-hidden="true" className="reward-rays reward-rays-slow" />
          <BrawlerCard brawler={brawler} secret={secretDrop} />
          <div className="relative flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={openAgain}
              className="arcade-button"
            >
              {t('reveal.again')}
            </button>
            <a
              href="/logout"
              className="text-sm text-foreground hover:underline"
            >
              {t('chest.logout')}
            </a>
          </div>
        </div>
      )}

      <Confetti active={phase === 'reveal'} />
      {!prefersReducedMotion && (phase === 'spinning' || phase === 'reveal') && (
        <div key={phase} aria-hidden="true" className="reward-flash" />
      )}
    </div>
  )
}
