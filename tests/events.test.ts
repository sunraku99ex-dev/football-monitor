import { describe, expect, it } from 'vitest'
import { detectEvents } from '../supabase/functions/_shared/events.ts'
import type { MatchRow } from '../supabase/functions/_shared/football.ts'

const base: MatchRow = {
  id: 1,
  competition_code: 'PL',
  season: 2026,
  matchday: 12,
  utc_date: '2026-11-11T15:00:00Z',
  status: 'IN_PLAY',
  minute: null,
  home_team_id: 57,
  away_team_id: 61,
  home_score: 0,
  away_score: 0,
}
const row = (changes: Partial<MatchRow>): MatchRow => ({ ...base, ...changes })
const types = (events: { type: string }[]) => events.map((e) => e.type)

describe('detectEvents', () => {
  it('emits nothing on first import', () => {
    expect(detectEvents(undefined, row({ status: 'FINISHED', home_score: 3, away_score: 1 }))).toEqual([])
  })

  it('emits KICK_OFF when a scheduled match starts', () => {
    const previous = row({ status: 'TIMED', home_score: null, away_score: null })
    expect(detectEvents(previous, row({}))).toEqual([
      { match_id: 1, type: 'KICK_OFF', team_id: null, home_score: 0, away_score: 0 },
    ])
  })

  it('emits a GOAL for the scoring team with the new score', () => {
    expect(detectEvents(row({ home_score: 1 }), row({ home_score: 1, away_score: 1 }))).toEqual([
      { match_id: 1, type: 'GOAL', team_id: 61, home_score: 1, away_score: 1 },
    ])
  })

  it('emits one GOAL per goal when both teams scored', () => {
    const events = detectEvents(row({}), row({ home_score: 2, away_score: 1 }))
    expect(events.map((e) => [e.team_id, e.home_score, e.away_score])).toEqual([
      [57, 1, 0],
      [57, 2, 0],
      [61, 2, 1],
    ])
  })

  it('emits HALF_TIME when the match is paused', () => {
    expect(types(detectEvents(row({ home_score: 1 }), row({ status: 'PAUSED', home_score: 1 })))).toEqual([
      'HALF_TIME',
    ])
    expect(detectEvents(row({ status: 'PAUSED' }), row({ status: 'PAUSED' }))).toEqual([])
  })

  it('emits FULL_TIME (after a late goal) when the match finishes', () => {
    const events = detectEvents(row({ home_score: 1 }), row({ status: 'FINISHED', home_score: 2 }))
    expect(types(events)).toEqual(['GOAL', 'FULL_TIME'])
    expect(events[1]).toMatchObject({ home_score: 2, away_score: 0 })
  })

  it('emits nothing when a goal is taken back', () => {
    expect(detectEvents(row({ home_score: 2, away_score: 1 }), row({ home_score: 1, away_score: 1 }))).toEqual([])
  })
})
