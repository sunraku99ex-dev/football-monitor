import type { CompetitionCode, Match, MatchStatus } from './types';

export const COMPETITIONS: Record<CompetitionCode, { name: string; short: string }> = {
  PL: { name: 'Premier League', short: 'EPL' },
  PD: { name: 'La Liga', short: 'LA LIGA' },
};

export const isLive = (status: MatchStatus) => status === 'IN_PLAY' || status === 'PAUSED';
export const isUpcoming = (status: MatchStatus) => status === 'SCHEDULED' || status === 'TIMED';

export function statusLabel(match: Match): string {
  switch (match.status) {
    case 'IN_PLAY':
      return match.minute ? `${match.minute}'` : 'LIVE';
    case 'PAUSED':
      return 'HT';
    case 'FINISHED':
      return 'FT';
    case 'POSTPONED':
      return 'PST';
    case 'SUSPENDED':
      return 'SUS';
    case 'CANCELLED':
      return 'CANC';
    default:
      return formatTime(match.utc_date);
  }
}

export function scoreLabel(match: Match): string {
  if (match.home_score === null || match.away_score === null) return 'vs';
  return `${match.home_score} - ${match.away_score}`;
}

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });

export function timeAgo(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/** Local calendar day key (YYYY-MM-DD) used to group matches by day. */
export function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
