import { describe, expect, it } from 'vitest';
import { meetings, nextMatch, positionChanges, rankTeams, recentMatches, resultFor } from '../src/lib/tableMath';
import type { Match } from '../src/lib/types';

let nextId = 1;
function match(home: number, away: number, day: string, score: [number, number] | null, matchday: number): Match {
  return {
    id: nextId++,
    competition_code: 'PL',
    season: 2026,
    matchday,
    utc_date: `${day}T15:00:00+00:00`,
    status: score ? 'FINISHED' : 'TIMED',
    minute: null,
    home_team_id: home,
    away_team_id: away,
    home_score: score?.[0] ?? null,
    away_score: score?.[1] ?? null,
  } as Match;
}

// Round 1: 1 beats 2, 3 draws 4. Round 2: 2 beats 3 4-0, 4 beats 1. Round 3 is still to play.
const season = [
  match(1, 2, '2026-08-01', [2, 0], 1),
  match(3, 4, '2026-08-01', [1, 1], 1),
  match(2, 3, '2026-08-08', [4, 0], 2),
  match(4, 1, '2026-08-08', [1, 0], 2),
  match(1, 3, '2026-08-15', null, 3),
  match(2, 4, '2026-08-15', null, 3),
];

describe('resultFor', () => {
  it('reads the result from the given team\'s side', () => {
    expect(resultFor(season[0], 1)).toBe('W');
    expect(resultFor(season[0], 2)).toBe('L');
    expect(resultFor(season[1], 4)).toBe('D');
  });
});

describe('recentMatches / nextMatch / meetings', () => {
  it('returns finished matches newest first and skips unplayed ones', () => {
    expect(recentMatches(season, 1).map((m) => m.matchday)).toEqual([2, 1]);
    expect(recentMatches(season, 1, 1)).toHaveLength(1);
  });

  it('finds the next unplayed match', () => {
    expect(nextMatch(season, 4)?.home_team_id).toBe(2);
  });

  it('finds matches between two teams at either ground', () => {
    expect(meetings([...season, match(2, 1, '2026-09-01', null, 4)], 1, 2)).toHaveLength(2);
  });
});

describe('rankTeams', () => {
  it('ranks by points, then goal difference, then goals scored', () => {
    // Points: 1 -> 3 (GD +1), 2 -> 3 (GD +2), 4 -> 4, 3 -> 1.
    expect([...rankTeams(season)]).toEqual([
      [4, 1],
      [2, 2],
      [1, 3],
      [3, 4],
    ]);
  });

  it('only counts matches before the cut-off', () => {
    expect(rankTeams(season, Date.parse('2026-08-05')).get(1)).toBe(1);
  });
});

describe('positionChanges', () => {
  it('compares the table now with the table before the latest played round', () => {
    const changes = positionChanges(season);
    // Before round 2: 1 (3 pts), then 3 and 4 (1 pt, 1 goal each; id breaks the tie), then 2.
    expect(changes.get(1)).toBe(-2);
    expect(changes.get(2)).toBe(2);
    expect(changes.get(4)).toBe(2);
    expect(changes.get(3)).toBe(-2);
  });

  it('returns no changes before the second round', () => {
    expect(positionChanges(season.slice(0, 2)).size).toBe(0);
  });
});
