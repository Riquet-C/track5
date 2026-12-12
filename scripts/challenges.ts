export interface ChallengeItem {
  deezerTrackId: number
  albumLabel?: string
  note?: string
}

export interface ChallengeDefinition {
  slug: string
  title: string
  description: string
  episodeNumber: number
  episodeUrl: string
  items: ChallengeItem[]
}

const TTPD = 'The Tortured Poets Department'
const THE_ANTHOLOGY = 'The Anthology'
const RELEASED_AFTER_EPISODE = "Sortie après l'épisode"

// Song lists follow each episode; songs released since are added with a note.
export const CHALLENGES: ChallengeDefinition[] = [
  {
    slug: 'pistes-1',
    title: 'Les pistes 1',
    description: "La chanson qui ouvre chaque album. Laquelle donne le mieux le ton de son époque ?",
    episodeNumber: 36,
    episodeUrl: 'https://shows.acast.com/treize/episodes/698cc78d3f15cb4dabd7fe88',
    items: [
      { deezerTrackId: 2282484 }, // Tim McGraw
      { deezerTrackId: 1332676962 }, // Fearless
      { deezerTrackId: 2355587695 }, // Mine
      { deezerTrackId: 1550966312 }, // State Of Grace
      { deezerTrackId: 2512293181 }, // Welcome To New York
      { deezerTrackId: 435491442 }, // ...Ready For It?
      { deezerTrackId: 737967282 }, // I Forgot That You Existed
      { deezerTrackId: 1053765212 }, // the 1
      { deezerTrackId: 1199760462 }, // willow
      { deezerTrackId: 2300267725 }, // Lavender Haze
      { deezerTrackId: 2757495911, albumLabel: TTPD }, // Fortnight
      { deezerTrackId: 4304169482 }, // The Fate of Ophelia
    ],
  },
  {
    slug: 'pistes-5',
    title: 'Les pistes 5',
    description: 'La piste la plus vulnérable de chaque album, celle que les fans attendent toujours.',
    episodeNumber: 5,
    episodeUrl: 'https://shows.acast.com/treize/episodes/674a0083a8c6690faa614a31',
    items: [
      { deezerTrackId: 2282488 }, // Cold As You
      { deezerTrackId: 1332677002 }, // White Horse
      { deezerTrackId: 2355587735 }, // Dear John
      { deezerTrackId: 1550966352 }, // All Too Well (5 minute version)
      { deezerTrackId: 2512293221 }, // All You Had To Do Was Stay
      { deezerTrackId: 435491482 }, // Delicate
      { deezerTrackId: 737967322 }, // The Archer
      { deezerTrackId: 1053765252 }, // my tears ricochet
      { deezerTrackId: 1199760502 }, // tolerate it
      { deezerTrackId: 2300267765 }, // You're On Your Own, Kid
      { deezerTrackId: 2757495951, albumLabel: TTPD }, // So Long, London
      { deezerTrackId: 2757496111, albumLabel: THE_ANTHOLOGY }, // How Did It End?
      { deezerTrackId: 4304169522, note: RELEASED_AFTER_EPISODE }, // Eldest Daughter
    ],
  },
  {
    slug: 'pistes-13',
    title: 'Les pistes 13',
    description: 'Le chiffre fétiche de Taylor. Chaque piste 13 est une chanson à part.',
    episodeNumber: 17,
    episodeUrl: 'https://shows.acast.com/treize/episodes/68089d6980a1a34ac594c4d7',
    items: [
      { deezerTrackId: 2282496 }, // Invisible
      { deezerTrackId: 1332677082 }, // Change
      { deezerTrackId: 2355587815 }, // Last Kiss
      { deezerTrackId: 1550966432 }, // The Lucky One
      { deezerTrackId: 2512293301 }, // Clean
      { deezerTrackId: 435491562 }, // This Is Why We Can't Have Nice Things
      { deezerTrackId: 737967402 }, // False God
      { deezerTrackId: 1053765332 }, // epiphany
      { deezerTrackId: 1199760582 }, // marjorie
      { deezerTrackId: 2300267845 }, // Mastermind
      { deezerTrackId: 2757496031, albumLabel: TTPD }, // I Can Do It With a Broken Heart
      { deezerTrackId: 2757496191, albumLabel: THE_ANTHOLOGY }, // The Bolter
      { deezerTrackId: 4304169612, note: RELEASED_AFTER_EPISODE }, // Patient Zero
    ],
  },
]
