import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '../components/LanguageSwitcher'

interface LockScreenProps {
  /** true, если вход не удался (колбэк вернул error=1). */
  error: boolean
}

export function LockScreen({ error }: LockScreenProps) {
  const { t } = useTranslation()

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

      <p
        className="pulse-tap text-6xl font-extrabold tracking-tight text-white sm:text-8xl"
        style={{ textShadow: '0 0 48px rgb(138 180 255 / 0.55)' }}
      >
        {t('lock.tap')}
      </p>
      <p className="mt-6 max-w-md text-lg text-white/55">{t('lock.subtitle')}</p>

      {error && (
        <p className="mt-6 rounded-full border border-red-400/30 bg-red-500/10 px-5 py-2 text-sm text-red-300">
          {t('lock.error')}
        </p>
      )}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <a
          href="/auth/vk"
          className="rounded-2xl bg-[#0077ff] px-8 py-3.5 font-semibold text-white shadow-[0_12px_40px_-12px_rgba(0,119,255,0.8)] transition-transform hover:scale-105"
        >
          {t('lock.vk')}
        </a>
        <a
          href="/auth/yandex"
          className="rounded-2xl bg-[#fc3f1d] px-8 py-3.5 font-semibold text-white shadow-[0_12px_40px_-12px_rgba(252,63,29,0.8)] transition-transform hover:scale-105"
        >
          {t('lock.yandex')}
        </a>
      </div>

      <p className="mt-8 text-xs text-white/35">{t('lock.privacy')}</p>
    </div>
  )
}
