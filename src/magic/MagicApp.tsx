import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '../components/LanguageSwitcher'
import { playReveal, playTick } from './audio'
import { BrawlerCard } from './BrawlerCard'
import { Chest } from './Chest'
import { Confetti } from './Confetti'
import { LockScreen } from './LockScreen'
import { rollRandom, userBrawler } from './roll'
import type { Player } from './roll'
import type { Brawler } from '../content/magic.deck'

type Phase = 'loading' | 'locked' | 'ready' | 'opening' | 'reveal'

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
  const [phase, setPhase] = useState<Phase>('loading')
  const [user, setUser] = useState<Player | null>(null)
  const [error, setError] = useState(false)
  const [brawler, setBrawler] = useState<Brawler | null>(null)
  const [secretDrop, setSecretDrop] = useState(false)

  const openedOnce = useRef(false)
  const secretArmed = useRef(false)
  const timers = useRef<number[]>([])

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

  const beginOpen = useCallback(() => {
    if (!user) return
    setPhase('opening')

    let step = 0
    for (let i = 0; i < 14; i += 1) {
      timers.current.push(
        window.setTimeout(() => {
          playTick(step)
          step += 1
        }, i * 160),
      )
    }

    timers.current.push(
      window.setTimeout(() => {
        const isSecret = secretArmed.current
        const firstOpen = !openedOnce.current
        openedOnce.current = true
        secretArmed.current = false

        const dropped = isSecret || firstOpen ? userBrawler(user) : rollRandom()
        setBrawler(dropped)
        setSecretDrop(isSecret)
        playReveal()
        setPhase('reveal')
      }, 2400),
    )
  }, [user])

  // Пасхалка: Konami-код -> гарантированный легендарный дроп (сам пользователь).
  useEffect(() => {
    let position = 0
    const onKeyDown = (event: KeyboardEvent) => {
      const expected = KONAMI[position]
      if (expected === undefined) return
      if (event.key.toLowerCase() === expected) {
        position += 1
        if (position === KONAMI.length && phase === 'ready') {
          position = 0
          secretArmed.current = true
          beginOpen()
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
    setSecretDrop(false)
    setPhase('ready')
  }

  return (
    <div className="bg-magic relative min-h-screen overflow-hidden text-white">
      <div aria-hidden="true" className="rays pointer-events-none absolute inset-0 z-0" />

      {phase === 'loading' && (
        <p className="relative z-10 flex min-h-screen items-center justify-center text-white/50">
          …
        </p>
      )}

      {phase === 'locked' && <LockScreen error={error} />}

      {user && (phase === 'ready' || phase === 'opening') && (
        <Chest
          user={{ name: user.name, avatar: user.avatar }}
          opening={phase === 'opening'}
          onOpen={beginOpen}
        />
      )}

      {phase === 'reveal' && brawler && (
        <div className="relative z-10 flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16 text-center">
          <div className="absolute right-5 top-5">
            <LanguageSwitcher />
          </div>
          <a
            href="/"
            className="absolute left-5 top-6 text-sm text-white/40 transition-colors hover:text-white/70"
          >
            ← {t('chest.back')}
          </a>

          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/60">
            {t('reveal.new')}
          </p>
          <BrawlerCard brawler={brawler} secret={secretDrop} />
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={openAgain}
              className="rounded-full border border-white/15 px-6 py-2.5 text-sm text-white/80 transition-colors hover:border-white/40 hover:text-white"
            >
              {t('reveal.again')}
            </button>
            <a
              href="/logout"
              className="rounded-full border border-white/15 px-6 py-2.5 text-sm text-white/80 transition-colors hover:border-white/40 hover:text-white"
            >
              {t('chest.logout')}
            </a>
          </div>
        </div>
      )}

      <Confetti active={phase === 'reveal'} />
    </div>
  )
}
