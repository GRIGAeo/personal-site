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
      initial={prefersReducedMotion ? false : { scale: 0.55, opacity: 0, y: 40 }}
      animate={prefersReducedMotion ? undefined : { scale: 1, opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`rarity-card brawler-frame rarity-${brawler.rarity} relative w-full max-w-sm rounded-3xl p-6 text-center text-ink`}
    >
      <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-ink/70">
        {t(`reveal.rarity.${brawler.rarity}`)}
      </p>

      <div className="mx-auto mt-4 h-44 w-44 overflow-hidden rounded-2xl border-2 border-ink/15 bg-white/15">
        {showPhoto ? (
          <img
            src={brawler.photo}
            alt=""
            onError={() => setPhotoFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div aria-hidden="true" className="flex h-full w-full items-center justify-center text-7xl">
            {brawler.emoji}
          </div>
        )}
      </div>

      <h2 className="mt-4 text-3xl font-extrabold leading-tight">{pick(brawler.name, locale)}</h2>
      <p className="mt-2 text-sm font-medium leading-snug text-ink/75">
        {pick(brawler.description, locale)}
      </p>

      {secret && <p className="mt-3 text-xs font-bold text-ink/80">{t('reveal.secret')}</p>}
    </motion.article>
  )
}
