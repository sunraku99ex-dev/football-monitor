import { describe, expect, it } from 'vitest'
import {
  type ApiMatch,
  toMatchRow,
  toScorerRows,
  toStandingRows,
  toTeamRow,
} from '../supabase/functions/_shared/football.ts'

const arsenal = {
  id: 57,
  name: 'Arsenal FC',
  shortName: 'Arsenal',
  tla: 'ARS',
  crest: 'https://crests.football-data.org/57.png',
}
const chelsea = {
  id: 61,
  name: 'Chelsea FC',
  shortName: 'Chelsea',
  tla: 'CHE',
  crest: 'https://crests.football-data.org/61.png',
}

describe('mapping football-data.org responses', () => {
  it('maps a team with stadium coordinates', () => {
    expect(toTeamRow({ ...arsenal, venue: 'Emirates Stadium' }, 'PL')).toEqual({
      id: 57,
      competition_code: 'PL',
      name: 'Arsenal FC',
      short_name: 'Arsenal',
      tla: 'ARS',
      crest: 'https://crests.football-data.org/57.png',
      venue: 'Emirates Stadium',
      lat: 51.5549,
      lng: -0.1084,
    })
  })

  it('maps a team from a match payload (no venue, unknown stadium)', () => {
    expect(toTeamRow({ ...arsenal, id: 999999 }, 'PL')).toMatchObject({ venue: null, lat: null, lng: null })
  })

  it('maps a match', () => {
    const match: ApiMatch = {
      id: 537900,
      utcDate: '2026-11-08T17:30:00Z',
      status: 'IN_PLAY',
      matchday: 11,
      season: { startDate: '2026-08-22' },
      homeTeam: arsenal,
      awayTeam: chelsea,
      score: { fullTime: { home: 2, away: 1 }, halfTime: { home: 1, away: 1 } },
    }
    expect(toMatchRow(match, 'PL')).toEqual({
      id: 537900,
      competition_code: 'PL',
      season: 2026,
      matchday: 11,
      utc_date: '2026-11-08T17:30:00Z',
      status: 'IN_PLAY',
      minute: null,
      home_team_id: 57,
      away_team_id: 61,
      home_score: 2,
      away_score: 1,
    })
    expect(toMatchRow({ ...match, status: 'LIVE', minute: 63 }, 'PL')).toMatchObject({ status: 'IN_PLAY', minute: 63 })
  })

  it('maps the TOTAL standings table', () => {
    const entry = {
      position: 1,
      team: { id: 86 },
      playedGames: 12,
      won: 10,
      draw: 1,
      lost: 1,
      points: 31,
      goalsFor: 29,
      goalsAgainst: 9,
      goalDifference: 20,
      form: 'W,W,D,W,W',
    }
    const rows = toStandingRows(
      {
        standings: [
          { type: 'TOTAL', table: [entry] },
          { type: 'HOME', table: [{ ...entry, points: 18 }] },
        ],
      },
      'PD',
    )
    expect(rows).toEqual([
      {
        competition_code: 'PD',
        team_id: 86,
        position: 1,
        played: 12,
        won: 10,
        draw: 1,
        lost: 1,
        points: 31,
        goals_for: 29,
        goals_against: 9,
        goal_difference: 20,
        form: 'W,W,D,W,W',
      },
    ])
  })

  it('maps scorers', () => {
    const rows = toScorerRows(
      {
        scorers: [
          {
            player: { id: 38101, name: 'Erling Haaland', nationality: 'Norway' },
            team: { id: 65 },
            goals: 14,
            assists: 2,
            penalties: null,
            playedMatches: 11,
          },
        ],
      },
      'PL',
    )
    expect(rows).toEqual([
      {
        competition_code: 'PL',
        player_id: 38101,
        player_name: 'Erling Haaland',
        nationality: 'Norway',
        team_id: 65,
        goals: 14,
        assists: 2,
        penalties: null,
        played_matches: 11,
      },
    ])
  })
})
