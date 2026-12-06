import { deck } from '../content/magic.deck'
import type { Brawler, BrawlerStat, Rarity } from '../content/magic.deck'

/** Кто вошёл на сайт (данные из /api/me). */
export interface Player {
  firstName: string
  name: string
  avatar: string | null
}

function first(items: readonly Brawler[]): Brawler {
  const item = items[0]
  if (!item) throw new Error('Колода пуста')
  return item
}

function pickByRarity(rarity: Rarity): Brawler {
  const pool = deck.filter((brawler) => brawler.rarity === rarity)
  const item = pool[Math.floor(Math.random() * pool.length)]
  return item ?? first(deck)
}

/** Случайный дроп из колоды с весами по редкости. */
export function rollRandom(): Brawler {
  const roll = Math.random()
  if (roll < 0.05) return pickByRarity('legendary')
  if (roll < 0.2) return pickByRarity('mythic')
  if (roll < 0.5) return pickByRarity('epic')
  return pickByRarity('rare')
}

/** Простой хеш строки — чтобы характеристики у человека всегда были одни и те же. */
function hash(input: string): number {
  let result = 0
  for (let i = 0; i < input.length; i += 1) {
    result = (result * 31 + input.charCodeAt(i)) >>> 0
  }
  return result
}

function stat(key: string, labels: BrawlerStat['label']): BrawlerStat {
  return { label: labels, value: 60 + (hash(key) % 41) }
}

/**
 * Боец-пользователь: имя берётся из профиля как есть, характеристики
 * считаются из имени, поэтому у каждого человека они свои и не меняются.
 */
export function userBrawler(player: Player): Brawler {
  return {
    id: 'you',
    rarity: 'legendary',
    name: { ru: player.firstName, en: player.firstName },
    description: {
      ru: `${player.firstName} — внатуууууре легенда`,
      en: `${player.firstName} — a certified legend`,
    },
    emoji: '👤',
    photo: player.avatar ?? undefined,
    stats: [
      stat(`p-${player.name}`, { ru: 'Сила', en: 'Power' }),
      stat(`s-${player.name}`, { ru: 'Скорость', en: 'Speed' }),
      stat(`l-${player.name}`, { ru: 'Удача', en: 'Luck' }),
      stat(`m-${player.name}`, { ru: 'Загадочность', en: 'Mystery' }),
    ],
  }
}
