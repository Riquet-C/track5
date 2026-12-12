export interface AlbumEdition {
  title: string
  deezerAlbumId: number
  // Cover's dominant hue brought to a fixed dark lightness (OKLCH L 0.32, C <= 0.05) so white text keeps 9:1.
  eraColor: string
  // Kept in the database for challenges, but left out of the album ranking.
  excludedTrackIds?: number[]
  extraTrackIds?: number[]
}

// Ordered by original release. Track selections match the ranking spreadsheet the app started from.
export const CATALOG: AlbumEdition[] = [
  {
    title: 'Taylor Swift', eraColor: '#2f4a44',
    deezerAlbumId: 227786,
    excludedTrackIds: [2282498], // Teardrops on My Guitar (Pop Version)
  },
  {
    title: "Fearless (Taylor's Version)", eraColor: '#4a4130',
    deezerAlbumId: 221543452,
    excludedTrackIds: [1332677112], // Forever & Always (Piano Version)
  },
  { title: "Speak Now (Taylor's Version)", eraColor: '#3f3150', deezerAlbumId: 461146065 },
  {
    title: "Red (Taylor's Version)", eraColor: '#4f2a2e',
    deezerAlbumId: 272247412,
    excludedTrackIds: [
      1550966352, // All Too Well (5 minute version, the 10 minute one is kept)
      1550966502, // State Of Grace (Acoustic Version)
    ],
  },
  { title: "1989 (Taylor's Version)", eraColor: '#2c4257', deezerAlbumId: 504180521 },
  { title: 'reputation', eraColor: '#26302b', deezerAlbumId: 52612062 },
  {
    title: 'Lover', eraColor: '#4f3045',
    deezerAlbumId: 108447472,
    extraTrackIds: [2195561837], // All Of The Girls You Loved Before
  },
  { title: 'folklore', eraColor: '#3d3f42', deezerAlbumId: 167766152 },
  { title: 'evermore', eraColor: '#4a3529', deezerAlbumId: 198167862 },
  {
    title: 'Midnights', eraColor: '#262d4a',
    deezerAlbumId: 446218925,
    excludedTrackIds: [
      2300267935, // Snow On The Beach (feat. More Lana Del Rey)
      2300267945, // Karma (feat. Ice Spice)
    ],
    extraTrackIds: [2561521562], // You're Losing Me (From The Vault)
  },
  { title: 'The Tortured Poets Department: The Anthology', eraColor: '#45403a', deezerAlbumId: 575252501 },
  { title: 'The Life of a Showgirl: The Encore', eraColor: '#4c3622', deezerAlbumId: 1103662682 },
]
