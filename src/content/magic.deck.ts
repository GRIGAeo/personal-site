/**
 * Колода бойцов для страницы /magic.
 * Здесь только данные: имя, редкость, описание и портрет.
 * Портреты лежат в public/: griga.webp, kakadu.webp, temshchik.webp, mister_P.webp.
 */

import type { Localized } from './config'

export type Rarity = 'rare' | 'epic' | 'mythic' | 'legendary'

export interface Brawler {
  id: string
  rarity: Rarity
  name: Localized
  description: Localized
  /** Эмодзи-заглушка, если файла с портретом нет. */
  emoji: string
  /** Путь к портрету внутри public/. */
  photo?: string
}

/** Путь к картинке с учётом base из vite.config.ts. */
const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

export const deck: Brawler[] = [
  {
    id: 'griga',
    rarity: 'legendary',
    name: { ru: 'Грига', en: 'Griga' },
    description: {
      ru: 'Frontend OCaml Enjoyer',
      en: 'Frontend OCaml Enjoyer',
    },
    emoji: '😎',
    photo: asset('griga.webp'),
  },
  {
    id: 'kakdu',
    rarity: 'epic',
    name: { ru: 'kakdu', en: 'kakdu' },
    description: {
      ru: 'Данный боец — сотрудник Jain Street. Мечтает всё переписать на OCaml',
      en: 'This brawler works at Jain Street. Dreams of rewriting everything in OCaml',
    },
    emoji: '🧑‍💻',
    photo: asset('kakadu.webp'),
  },
  {
    id: 'temschik',
    rarity: 'rare',
    name: { ru: 'темщик', en: 'Temschik' },
    description: {
      ru: 'Обожает крипту, есть ларёк с шавой, но налоговая не понимает, почему у него обороты как весь ВВП Прибалтики',
      en: "Loves crypto and runs a shawarma stand, but the tax office can't figure out why his turnover matches the whole Baltics' GDP",
    },
    emoji: '🥙',
    photo: asset('temshchik.webp'),
  },
  {
    id: 'mister-p',
    rarity: 'mythic',
    name: { ru: 'Мистер П', en: 'Mister P' },
    description: {
      ru: 'С кое-кем кое-что',
      en: 'A certain something with a certain someone',
    },
    emoji: '🕶️',
    photo: asset('mister_P.webp'),
  },
]
