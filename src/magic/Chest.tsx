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
        className="group relative mt-10"
        aria-label={t('chest.open')}
      >
        <div aria-hidden="true" className={`loot-box ${opening ? 'chest-shake' : ''}`}>
          <div className="loot-case" />
          <div className="loot-light" />
          <div className="loot-lid" />
          <div className="loot-lock"><span /></div>
        </div>
        <p className="arcade-button mt-9">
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
