import type { MatchRow } from './football.ts'

export type EventType = 'KICK_OFF' | 'GOAL' | 'HALF_TIME' | 'FULL_TIME'

export interface EventRow {
  match_id: number
  type: EventType
  team_id: number | null
  home_score: number | null
  away_score: number | null
}

const NOT_STARTED = ['SCHEDULED', 'TIMED']

// Compares the stored row with the fresh one. A match with no stored row is a first import
// and produces no events, so the first sync does not flood the feed.
export function detectEvents(previous: MatchRow | undefined, next: MatchRow): EventRow[] {
  if (!previous) return []
  const events: EventRow[] = []
  const add = (type: EventType, teamId: number | null, home: number | null, away: number | null) =>
    events.push({ match_id: next.id, type, team_id: teamId, home_score: home, away_score: away })

  if (NOT_STARTED.includes(previous.status) && next.status === 'IN_PLAY') {
    add('KICK_OFF', null, 0, 0)
  }

  const nextHome = next.home_score ?? 0
  const nextAway = next.away_score ?? 0
  // Starting from the lower value means a side whose score went down (VAR) adds no goals.
  let home = Math.min(previous.home_score ?? 0, nextHome)
  let away = Math.min(previous.away_score ?? 0, nextAway)
  // The API does not say which goal came first, so home goals are listed before away goals.
  while (home < nextHome) add('GOAL', next.home_team_id, ++home, away)
  while (away < nextAway) add('GOAL', next.away_team_id, home, ++away)

  if (previous.status !== 'PAUSED' && next.status === 'PAUSED') {
    add('HALF_TIME', null, next.home_score, next.away_score)
  }
  if (previous.status !== 'FINISHED' && next.status === 'FINISHED') {
    add('FULL_TIME', null, next.home_score, next.away_score)
  }
  return events
}
