import type { Match } from './types';
import { isUpcoming } from './format';

export type Result = 'W' | 'D' | 'L';

export const isFinished = (m: Match) => m.status === 'FINISHED' && m.home_score !== null && m.away_score !== null;
const plays = (m: Match, teamId: number) => m.home_team_id === teamId || m.away_team_id === teamId;
const byDate = (a: Match, b: Match) => Date.parse(a.utc_date) - Date.parse(b.utc_date);

export function resultFor(match: Match, teamId: number): Result {
  const atHome = match.home_team_id === teamId;
  const own = (atHome ? match.home_score : match.away_score) ?? 0;
  const other = (atHome ? match.away_score : match.home_score) ?? 0;
  return own > other ? 'W' : own < other ? 'L' : 'D';
}

/** The team's last `count` finished matches, newest first. */
export function recentMatches(matches: Match[], teamId: number, count = 5): Match[] {
  return matches
    .filter((m) => isFinished(m) && plays(m, teamId))
    .sort(byDate)
    .slice(-count)
    .reverse();
}

export function nextMatch(matches: Match[], teamId: number): Match | undefined {
  return matches.filter((m) => isUpcoming(m.status) && plays(m, teamId)).sort(byDate)[0];
}

/** Matches between two teams at either ground, oldest first. */
export function meetings(matches: Match[], teamA: number, teamB: number): Match[] {
  return matches.filter((m) => plays(m, teamA) && plays(m, teamB)).sort(byDate);
}

/**
 * Table positions by points, goal difference and goals scored, counting matches that kicked off
 * before `before` (a timestamp; all finished matches when omitted).
 */
export function rankTeams(matches: Match[], before?: number): Map<number, number> {
  const rows = new Map<number, { points: number; gd: number; gf: number }>();
  for (const m of matches) {
    for (const id of [m.home_team_id, m.away_team_id]) if (!rows.has(id)) rows.set(id, { points: 0, gd: 0, gf: 0 });
  }
  for (const m of matches) {
    if (!isFinished(m) || (before !== undefined && Date.parse(m.utc_date) >= before)) continue;
    const home = rows.get(m.home_team_id)!;
    const away = rows.get(m.away_team_id)!;
    const [hs, as] = [m.home_score!, m.away_score!];
    home.gf += hs;
    home.gd += hs - as;
    away.gf += as;
    away.gd += as - hs;
    if (hs > as) home.points += 3;
    else if (hs < as) away.points += 3;
    else {
      home.points += 1;
      away.points += 1;
    }
  }
  const order = [...rows].sort(([idA, a], [idB, b]) => b.points - a.points || b.gd - a.gd || b.gf - a.gf || idA - idB);
  return new Map(order.map(([id], i) => [id, i + 1]));
}

/**
 * Places each team moved since the start of the latest round with a finished match (positive = up).
 * Both tables use the same simple tie-breakers, so the change is not affected by official
 * tie-break rules such as La Liga's head-to-head.
 */
export function positionChanges(matches: Match[]): Map<number, number> {
  const latestRound = Math.max(0, ...matches.filter(isFinished).map((m) => m.matchday ?? 0));
  if (latestRound <= 1) return new Map();
  const roundStart = Math.min(...matches.filter((m) => m.matchday === latestRound).map((m) => Date.parse(m.utc_date)));
  const before = rankTeams(matches, roundStart);
  const now = rankTeams(matches);
  return new Map([...now].map(([id, position]) => [id, before.get(id)! - position]));
}
