import { stadiums } from './stadiums.ts'

export type CompetitionCode = 'PL' | 'PD'

// football-data.org v4 response types (only the fields we use).

export interface ApiTeam {
  id: number
  name: string
  shortName: string
  tla: string
  crest: string | null
  venue?: string | null // only on /teams, not on the team objects inside a match
}

export interface ApiMatch {
  id: number
  utcDate: string
  status: string
  matchday: number | null
  season: { startDate: string }
  minute?: number | null // often missing on the free plan
  homeTeam: ApiTeam
  awayTeam: ApiTeam
  score: {
    fullTime: { home: number | null; away: number | null }
    halfTime: { home: number | null; away: number | null }
  }
}

export interface ApiTeamsResponse {
  teams: ApiTeam[]
}

export interface ApiMatchesResponse {
  matches: ApiMatch[]
}

export interface ApiStandingsResponse {
  standings: {
    type: string
    table: {
      position: number
      team: { id: number }
      playedGames: number
      won: number
      draw: number
      lost: number
      points: number
      goalsFor: number
      goalsAgainst: number
      goalDifference: number
      form: string | null
    }[]
  }[]
}

export interface ApiScorersResponse {
  scorers: {
    player: { id: number; name: string; nationality: string | null }
    team: { id: number }
    goals: number
    assists: number | null
    penalties: number | null
    playedMatches: number | null
  }[]
}

// Database rows (see supabase/migrations/20261111000000_football_monitor.sql).

export interface TeamRow {
  id: number
  competition_code: CompetitionCode
  name: string
  short_name: string
  tla: string
  crest: string | null
  venue: string | null
  lat: number | null
  lng: number | null
}

export interface MatchRow {
  id: number
  competition_code: CompetitionCode
  season: number
  matchday: number | null
  utc_date: string
  status: string
  minute: number | null
  home_team_id: number
  away_team_id: number
  home_score: number | null
  away_score: number | null
}

export interface StandingRow {
  competition_code: CompetitionCode
  team_id: number
  position: number
  played: number
  won: number
  draw: number
  lost: number
  points: number
  goals_for: number
  goals_against: number
  goal_difference: number
  form: string | null
}

export interface ScorerRow {
  competition_code: CompetitionCode
  player_id: number
  player_name: string
  nationality: string | null
  team_id: number
  goals: number
  assists: number | null
  penalties: number | null
  played_matches: number | null
}

export function toTeamRow(team: ApiTeam, competitionCode: CompetitionCode): TeamRow {
  const stadium = stadiums[team.id]
  return {
    id: team.id,
    competition_code: competitionCode,
    name: team.name,
    short_name: team.shortName,
    tla: team.tla,
    crest: team.crest,
    venue: stadium?.venue ?? team.venue ?? null,
    lat: stadium?.lat ?? null,
    lng: stadium?.lng ?? null,
  }
}

export function toMatchRow(match: ApiMatch, competitionCode: CompetitionCode): MatchRow {
  return {
    id: match.id,
    competition_code: competitionCode,
    season: Number(match.season.startDate.slice(0, 4)),
    matchday: match.matchday,
    utc_date: match.utcDate,
    // The API uses LIVE and IN_PLAY for the same state; store one value.
    status: match.status === 'LIVE' ? 'IN_PLAY' : match.status,
    minute: match.minute ?? null,
    home_team_id: match.homeTeam.id,
    away_team_id: match.awayTeam.id,
    home_score: match.score.fullTime.home,
    away_score: match.score.fullTime.away,
  }
}

export function toStandingRows(
  response: ApiStandingsResponse,
  competitionCode: CompetitionCode,
): StandingRow[] {
  const total = response.standings.find((s) => s.type === 'TOTAL')
  if (!total) return []
  return total.table.map((row) => ({
    competition_code: competitionCode,
    team_id: row.team.id,
    position: row.position,
    played: row.playedGames,
    won: row.won,
    draw: row.draw,
    lost: row.lost,
    points: row.points,
    goals_for: row.goalsFor,
    goals_against: row.goalsAgainst,
    goal_difference: row.goalDifference,
    form: row.form,
  }))
}

export function toScorerRows(
  response: ApiScorersResponse,
  competitionCode: CompetitionCode,
): ScorerRow[] {
  return response.scorers.map((s) => ({
    competition_code: competitionCode,
    player_id: s.player.id,
    player_name: s.player.name,
    nationality: s.player.nationality,
    team_id: s.team.id,
    goals: s.goals,
    assists: s.assists,
    penalties: s.penalties,
    played_matches: s.playedMatches,
  }))
}
