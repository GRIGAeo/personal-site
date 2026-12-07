import { useTranslation } from 'react-i18next'
import { pick } from '../content/config'
import type { Brawler } from '../content/magic.deck'
import { useLocale } from '../useLocale'
import { BrawlerPortrait } from './BrawlerPortrait'

interface BrawlerCardProps {
  brawler: Brawler
  /** true — дроп по пасхалке (показываем подпись). */
  secret: boolean
}

export function BrawlerCard({ brawler, secret }: BrawlerCardProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  return (
    <article className="reward-card">
      <div className="reward-portrait">
        <BrawlerPortrait brawler={brawler} />
      </div>
      <div className="reward-details">
        <p className="reward-kicker">{t('reveal.new')}</p>
        <h1 className="reward-name">{pick(brawler.name, locale)}</h1>
        <p className="reward-rarity">{t(`reveal.rarity.${brawler.rarity}`)}</p>
        <p className="reward-description">{pick(brawler.description, locale)}</p>
        {secret && <p className="mt-3 text-sm font-bold text-[var(--reward-light)]">{t('reveal.secret')}</p>}
      </div>
    </article>
  )
}
