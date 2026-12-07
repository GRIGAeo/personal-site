import { useTranslation } from 'react-i18next'
import { config, magicUrl, pick } from '../content/config'
import { useLocale } from '../useLocale'
import { SiteControls } from './SiteControls'

const navItems = [
  { href: '#about', key: 'nav.about' },
  { href: '#interests', key: 'nav.interests' },
  { href: '#skills', key: 'nav.skills' },
  { href: '#contacts', key: 'nav.contacts' },
] as const

export function Navbar() {
  const { t } = useTranslation()
  const locale = useLocale()

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-foreground/5 bg-ink/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-5 sm:px-8">
        <a
          href="#top"
          className="min-w-0 truncate text-sm font-medium text-foreground"
        >
          {pick(config.name, locale)}
        </a>

        <div className="flex shrink-0 items-center gap-3 md:gap-4">
          <nav aria-label={t('nav.label')} className="flex items-center gap-4">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hidden text-sm text-muted transition-colors hover:text-foreground md:block"
              >
                {t(item.key)}
              </a>
            ))}
            <a
              href={magicUrl}
              className="whitespace-nowrap text-xs font-medium text-accent sm:text-sm"
            >
              {t('nav.magic')}
            </a>
          </nav>
          <SiteControls />
        </div>
      </div>
    </header>
  )
}
