/**
 * Колода бойцов для страницы /magic.
 * Здесь только данные: имя, редкость, описание и характеристики.
 * Портреты лежат в public/: griga.jpg, kakadu.jpg, temshchik.jpg, mister_P.jpg.
 */

import type { Localized } from './config'

export type Rarity = 'rare' | 'epic' | 'mythic' | 'legendary'

export interface BrawlerStat {
  label: Localized
  /** 0–100, показывается барами на карточке. */
  value: number
}

export interface Brawler {
  id: string
  rarity: Rarity
  name: Localized
  description: Localized
  /** Эмодзи-заглушка, если файла с портретом нет. */
  emoji: string
  /** Путь к портрету внутри public/. */
  photo?: string
  stats: BrawlerStat[]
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
    photo: asset('griga.jpg'),
    stats: [
      { label: { ru: 'Математика', en: 'Maths' }, value: 92 },
      { label: { ru: 'OCaml', en: 'OCaml' }, value: 87 },
      { label: { ru: 'Харизма', en: 'Charisma' }, value: 91 },
      { label: { ru: 'Сон', en: 'Sleep' }, value: 14 },
    ],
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
    photo: asset('kakadu.jpg'),
    stats: [
      { label: { ru: 'OCaml', en: 'OCaml' }, value: 96 },
      { label: { ru: 'Jain Street', en: 'Jain Street' }, value: 90 },
      { label: { ru: 'Мечты', en: 'Dreams' }, value: 99 },
      { label: { ru: 'Сон', en: 'Sleep' }, value: 18 },
    ],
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
    photo: asset('temshchik.jpg'),
    stats: [
      { label: { ru: 'Крипта', en: 'Crypto' }, value: 97 },
      { label: { ru: 'Шава', en: 'Shawarma' }, value: 100 },
      { label: { ru: 'Обороты', en: 'Turnover' }, value: 99 },
      { label: { ru: 'Отчётность', en: 'Tax reports' }, value: 3 },
    ],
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
    photo: asset('mister_P.jpg'),
    stats: [
      { label: { ru: 'Интрига', en: 'Intrigue' }, value: 100 },
      { label: { ru: 'Тайна', en: 'Secrecy' }, value: 100 },
      { label: { ru: 'Кое-что', en: 'Something' }, value: 98 },
      { label: { ru: 'Свидетели', en: 'Witnesses' }, value: 1 },
    ],
  },
]
