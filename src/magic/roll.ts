import { deck } from '../content/magic.deck'
import type { Brawler, Rarity } from '../content/magic.deck'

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

/**
 * Боец-пользователь: имя берётся из профиля как есть, портрет — аватар.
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
  }
}
