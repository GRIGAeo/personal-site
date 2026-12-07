import { useState } from 'react'
import type { Brawler } from '../content/magic.deck'

export function BrawlerPortrait({ brawler }: { brawler: Brawler }) {
  const [failed, setFailed] = useState(false)

  if (!brawler.photo || failed) {
    return <span aria-hidden="true" className="portrait-emoji">{brawler.emoji}</span>
  }

  return (
    <img
      src={brawler.photo}
      alt=""
      onError={() => setFailed(true)}
      className={brawler.id === 'you' ? 'portrait-avatar' : 'portrait-cutout'}
    />
  )
}
