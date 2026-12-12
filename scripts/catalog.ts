export interface AlbumEdition {
  title: string
  deezerAlbumId: number
  // Kept in the database for challenges, but left out of the album ranking.
  excludedTrackIds?: number[]
  extraTrackIds?: number[]
}

// Ordered by original release. Track selections match the ranking spreadsheet the app started from.
export const CATALOG: AlbumEdition[] = [
  {
    title: 'Taylor Swift',
    deezerAlbumId: 227786,
    excludedTrackIds: [2282498], // Teardrops on My Guitar (Pop Version)
  },
  {
    title: "Fearless (Taylor's Version)",
    deezerAlbumId: 221543452,
    excludedTrackIds: [1332677112], // Forever & Always (Piano Version)
  },
  { title: "Speak Now (Taylor's Version)", deezerAlbumId: 461146065 },
  {
    title: "Red (Taylor's Version)",
    deezerAlbumId: 272247412,
    excludedTrackIds: [
      1550966352, // All Too Well (5 minute version, the 10 minute one is kept)
      1550966502, // State Of Grace (Acoustic Version)
    ],
  },
  { title: "1989 (Taylor's Version)", deezerAlbumId: 504180521 },
  { title: 'reputation', deezerAlbumId: 52612062 },
  {
    title: 'Lover',
    deezerAlbumId: 108447472,
    extraTrackIds: [2195561837], // All Of The Girls You Loved Before
  },
  { title: 'folklore', deezerAlbumId: 167766152 },
  { title: 'evermore', deezerAlbumId: 198167862 },
  {
    title: 'Midnights',
    deezerAlbumId: 446218925,
    excludedTrackIds: [
      2300267935, // Snow On The Beach (feat. More Lana Del Rey)
      2300267945, // Karma (feat. Ice Spice)
    ],
    extraTrackIds: [2561521562], // You're Losing Me (From The Vault)
  },
  { title: 'The Tortured Poets Department: The Anthology', deezerAlbumId: 575252501 },
  { title: 'The Life of a Showgirl: The Encore', deezerAlbumId: 1103662682 },
]
