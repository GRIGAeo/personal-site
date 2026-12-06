import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '../components/LanguageSwitcher'

interface ChestProps {
  user: { name: string; avatar: string | null }
  /** true — сундук уже открывается (тряска + тики). */
  opening: boolean
  onOpen: () => void
}

export function Chest({ user, opening, onOpen }: ChestProps) {
  const { t } = useTranslation()
  const [avatarFailed, setAvatarFailed] = useState(false)
  const showAvatar = Boolean(user.avatar) && !avatarFailed

  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
      <div className="absolute right-5 top-5">
        <LanguageSwitcher />
      </div>
      <a
        href="/"
        className="absolute left-5 top-6 text-sm text-white/40 transition-colors hover:text-white/70"
      >
        ← {t('chest.back')}
      </a>

      <div className="flex items-center gap-3">
        {showAvatar ? (
          <img
            src={user.avatar ?? undefined}
            alt=""
            onError={() => setAvatarFailed(true)}
            className="h-10 w-10 rounded-full border border-white/15 object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-lg"
          >
            👤
          </div>
        )}
        <p className="text-lg text-white/80">{t('chest.greeting', { name: user.name })}</p>
      </div>

      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        className="group relative mt-14"
        aria-label={t('chest.open')}
      >
        <div
          className={`relative flex h-44 w-64 items-end justify-center rounded-2xl bg-gradient-to-b from-[#3b52db] to-[#1e2b8f] pb-5 text-7xl shadow-[0_24px_90px_-24px_rgba(59,82,219,0.9)] ${
            opening
              ? 'chest-shake'
              : 'transition-transform duration-300 group-hover:scale-105'
          }`}
        >
          <span aria-hidden="true" className="absolute inset-x-0 top-5 h-1.5 bg-[#ffd166]" />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-0 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[#c79a2e] bg-[#ffd166] shadow"
          />
          <span aria-hidden="true">🎁</span>
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-white/50">
          {t('chest.open')}
        </p>
      </button>

      <a
        href="/logout"
        className="mt-12 text-sm text-white/40 transition-colors hover:text-white/70"
      >
        {t('chest.logout')}
      </a>
    </div>
  )
}
