const SECONDS_PER_MINUTE = 60
const SECONDS_DIGITS = 2

export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE)
  const seconds = String(totalSeconds % SECONDS_PER_MINUTE).padStart(SECONDS_DIGITS, '0')
  return `${minutes}:${seconds}`
}

const SCORE_FORMAT = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function formatScore(score: number): string {
  return SCORE_FORMAT.format(score)
}

export function formatFanCount(count: number): string {
  return `${count} ${count > 1 ? 'fans' : 'fan'}`
}

const AVERAGE_RANK_FORMAT = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

export function formatAverageRank(averageRank: number): string {
  return AVERAGE_RANK_FORMAT.format(averageRank)
}

const SHORT_SCORE_FORMAT = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function formatShortScore(score: number): string {
  return SHORT_SCORE_FORMAT.format(score)
}
