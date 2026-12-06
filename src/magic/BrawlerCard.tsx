import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useReducedMotion } from 'motion/react'
import { pick } from '../content/config'
import type { Brawler } from '../content/magic.deck'
import { useLocale } from '../useLocale'

interface BrawlerCardProps {
  brawler: Brawler
  /** true — дроп по пасхалке (показываем подпись). */
  secret: boolean
}

export function BrawlerCard({ brawler, secret }: BrawlerCardProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const prefersReducedMotion = useReducedMotion()
  const [photoFailed, setPhotoFailed] = useState(false)
  const showPhoto = Boolean(brawler.photo) && !photoFailed

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { scale: 0.6, opacity: 0, rotateY: -60 }}
      animate={prefersReducedMotion ? undefined : { scale: 1, opacity: 1, rotateY: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className={`rarity-card brawler-frame rarity-${brawler.rarity} relative w-full max-w-sm rounded-3xl p-6 text-left text-ink`}
    >
      <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-ink/70">
        {t(`reveal.rarity.${brawler.rarity}`)}
      </p>

      <div className="mt-3 flex items-center gap-4">
        {showPhoto ? (
          <img
            src={brawler.photo}
            alt=""
            onError={() => setPhotoFailed(true)}
            className="h-20 w-20 shrink-0 rounded-2xl border-2 border-ink/15 object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-ink/15 bg-white/20 text-4xl"
          >
            {brawler.emoji}
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-2xl font-extrabold leading-tight">{pick(brawler.name, locale)}</h2>
          <p className="mt-1 text-sm font-medium leading-snug text-ink/75">
            {pick(brawler.description, locale)}
          </p>
        </div>
      </div>

      <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-ink/60">
        {t('reveal.stats')}
      </p>
      <div className="mt-2 space-y-2.5">
        {brawler.stats.map((stat) => (
          <div key={pick(stat.label, 'ru')}>
            <div className="flex justify-between text-xs font-semibold text-ink/75">
              <span>{pick(stat.label, locale)}</span>
              <span>{stat.value}</span>
            </div>
            <div className="mt-1 h-2.5 rounded-full bg-ink/15">
              <div className="h-full rounded-full bg-ink/80" style={{ width: `${stat.value}%` }} />
            </div>
          </div>
        ))}
      </div>

      {secret && (
        <p className="mt-4 text-center text-xs font-bold text-ink/80">{t('reveal.secret')}</p>
      )}
    </motion.article>
  )
}
