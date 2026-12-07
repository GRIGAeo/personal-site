import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { currentTheme, setTheme } from '../theme'
import { LanguageSwitcher } from './LanguageSwitcher'

export function SiteControls() {
  const { t } = useTranslation()
  const [theme, updateTheme] = useState(currentTheme)
  const isLight = theme === 'light'
  const label = t(isLight ? 'theme.useDark' : 'theme.useLight')

  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => {
          const next = isLight ? 'dark' : 'light'
          setTheme(next)
          updateTheme(next)
        }}
        className="grid size-9 place-items-center rounded-full border border-foreground/10 bg-panel text-muted transition-colors hover:border-accent/40 hover:text-foreground"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-5">
          {isLight ? (
            <path d="M20.5 15.1A8.6 8.6 0 0 1 8.9 3.5a8.6 8.6 0 1 0 11.6 11.6Z" />
          ) : (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" />
            </>
          )}
        </svg>
      </button>
      <LanguageSwitcher />
    </div>
  )
}
