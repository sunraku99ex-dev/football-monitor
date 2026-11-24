import type { Match, MatchEvent } from './types';

export function describeEvent(event: MatchEvent, match: Match): string {
  const { home_team, away_team } = match;
  const score = `${home_team.short_name} ${event.home_score ?? 0}-${event.away_score ?? 0} ${away_team.short_name}`;
  switch (event.type) {
    case 'GOAL': {
      const scorer = event.team_id === home_team.id ? home_team : away_team;
      return `⚽ Goal for ${scorer.short_name}! ${score}`;
    }
    case 'KICK_OFF':
      return `Kick-off: ${home_team.short_name} vs ${away_team.short_name}`;
    case 'HALF_TIME':
      return `Half-time: ${score}`;
    case 'FULL_TIME':
      return `Full-time: ${score}`;
  }
}
