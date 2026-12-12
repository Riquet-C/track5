import { writeFile } from 'node:fs/promises'
import { CATALOG, type AlbumEdition } from './catalog.ts'
import { CHALLENGES, type ChallengeDefinition } from './challenges.ts'

const DEEZER_API_URL = 'https://api.deezer.com'
const MAX_TRACKS_PER_ALBUM = 100
const SEED_PATH = new URL('../supabase/seed.sql', import.meta.url)

interface DeezerTrack {
  id: number
  title: string
  duration: number
}

interface DeezerAlbum {
  release_date: string
  cover_xl: string
}

interface CatalogTrack {
  track: DeezerTrack
  trackNumber: number | null
}

interface CatalogAlbum {
  edition: AlbumEdition
  position: number
  album: DeezerAlbum
  tracks: CatalogTrack[]
}

async function fetchDeezer<T>(path: string): Promise<T> {
  const response = await fetch(`${DEEZER_API_URL}${path}`)
  const body = (await response.json()) as T & { error?: unknown }
  if (!response.ok || body.error) {
    throw new Error(`Deezer ${path} failed: ${JSON.stringify(body.error ?? response.status)}`)
  }
  return body as T
}

function numberRankedTracks(tracks: DeezerTrack[], excludedTrackIds: Set<number>): CatalogTrack[] {
  let nextTrackNumber = 1
  return tracks.map((track) => ({
    track,
    trackNumber: excludedTrackIds.has(track.id) ? null : nextTrackNumber++,
  }))
}

async function fetchAlbumTracks(edition: AlbumEdition): Promise<CatalogTrack[]> {
  const { data } = await fetchDeezer<{ data: DeezerTrack[] }>(
    `/album/${edition.deezerAlbumId}/tracks?limit=${MAX_TRACKS_PER_ALBUM}`,
  )
  const extraTracks = await Promise.all(
    (edition.extraTrackIds ?? []).map((trackId) => fetchDeezer<DeezerTrack>(`/track/${trackId}`)),
  )
  return numberRankedTracks([...data, ...extraTracks], new Set(edition.excludedTrackIds ?? []))
}

async function fetchCatalogAlbum(edition: AlbumEdition, index: number): Promise<CatalogAlbum> {
  const [album, tracks] = await Promise.all([
    fetchDeezer<DeezerAlbum>(`/album/${edition.deezerAlbumId}`),
    fetchAlbumTracks(edition),
  ])
  return { edition, position: index + 1, album, tracks }
}

function sqlText(value: string | undefined): string {
  return value === undefined ? 'null' : `'${value.replaceAll("'", "''")}'`
}

function albumUpsertSql({ edition, position, album }: CatalogAlbum): string {
  return `insert into public.albums (deezer_id, title, release_date, cover_url, position, era_color)
values (${edition.deezerAlbumId}, ${sqlText(edition.title)}, ${sqlText(album.release_date)}, ${sqlText(album.cover_xl)}, ${position}, ${sqlText(edition.eraColor)})
on conflict (deezer_id) do update set
  title = excluded.title,
  era_color = excluded.era_color,
  release_date = excluded.release_date,
  cover_url = excluded.cover_url,
  position = excluded.position;`
}

function tracksUpsertSql({ edition, tracks }: CatalogAlbum): string {
  const rows = tracks.map(
    ({ track, trackNumber }) =>
      `  (${track.id}, ${sqlText(track.title)}, ${trackNumber ?? 'null'}::smallint, ${track.duration})`,
  )
  return `insert into public.tracks (album_id, deezer_id, title, track_number, duration_seconds)
select album.id, track.deezer_id, track.title, track.track_number, track.duration_seconds
from public.albums album
cross join (values
${rows.join(',\n')}
) as track (deezer_id, title, track_number, duration_seconds)
where album.deezer_id = ${edition.deezerAlbumId}
on conflict (deezer_id) do update set
  album_id = excluded.album_id,
  title = excluded.title,
  track_number = excluded.track_number,
  duration_seconds = excluded.duration_seconds;`
}

function challengeUpsertSql(challenge: ChallengeDefinition, index: number): string {
  return `insert into public.challenges (slug, title, description, episode_number, episode_url, position)
values (${sqlText(challenge.slug)}, ${sqlText(challenge.title)}, ${sqlText(challenge.description)}, ${challenge.episodeNumber}, ${sqlText(challenge.episodeUrl)}, ${index + 1})
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  episode_number = excluded.episode_number,
  episode_url = excluded.episode_url,
  position = excluded.position;`
}

function challengeItemsUpsertSql(challenge: ChallengeDefinition): string {
  const rows = challenge.items.map(
    (item, index) =>
      `  (${item.deezerTrackId}, ${index + 1}, ${sqlText(item.albumLabel)}, ${sqlText(item.note)})`,
  )
  return `insert into public.challenge_items (challenge_id, track_id, position, album_label, note)
select challenge.id, track.id, item.position, item.album_label, item.note
from public.challenges challenge
cross join (values
${rows.join(',\n')}
) as item (deezer_id, position, album_label, note)
join public.tracks track on track.deezer_id = item.deezer_id
where challenge.slug = ${sqlText(challenge.slug)}
on conflict (challenge_id, track_id) do update set
  position = excluded.position,
  album_label = excluded.album_label,
  note = excluded.note;`
}

function assertChallengeTracksExist(catalogAlbums: CatalogAlbum[]): void {
  const knownTrackIds = new Set(catalogAlbums.flatMap(({ tracks }) => tracks.map(({ track }) => track.id)))
  const missingTrackIds = CHALLENGES.flatMap((challenge) =>
    challenge.items.filter((item) => !knownTrackIds.has(item.deezerTrackId)).map((item) => `${challenge.slug}: ${item.deezerTrackId}`),
  )
  if (missingTrackIds.length > 0) {
    throw new Error(`Challenge tracks missing from the catalog: ${missingTrackIds.join(', ')}`)
  }
}

const catalogAlbums = await Promise.all(CATALOG.map(fetchCatalogAlbum))
assertChallengeTracksExist(catalogAlbums)

const statements = [
  ...catalogAlbums.flatMap((catalogAlbum) => [albumUpsertSql(catalogAlbum), tracksUpsertSql(catalogAlbum)]),
  ...CHALLENGES.flatMap((challenge, index) => [challengeUpsertSql(challenge, index), challengeItemsUpsertSql(challenge)]),
]
const header = '-- Generated by scripts/build-seed.ts from scripts/catalog.ts, scripts/challenges.ts and the Deezer API. Do not edit by hand.'
await writeFile(SEED_PATH, [header, 'begin;', ...statements, 'commit;', ''].join('\n\n'))

for (const { edition, tracks } of catalogAlbums) {
  const rankedCount = tracks.filter(({ trackNumber }) => trackNumber !== null).length
  console.log(`${edition.title}: ${rankedCount} ranked tracks, ${tracks.length - rankedCount} kept for challenges`)
}
for (const challenge of CHALLENGES) {
  console.log(`Challenge ${challenge.slug}: ${challenge.items.length} songs`)
}
