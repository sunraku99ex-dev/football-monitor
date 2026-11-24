export type CompetitionCode = 'PL' | 'PD';
export type CompetitionFilter = CompetitionCode | 'ALL';

export type MatchStatus =
  | 'SCHEDULED'
  | 'TIMED'
  | 'IN_PLAY'
  | 'PAUSED'
  | 'FINISHED'
  | 'POSTPONED'
  | 'SUSPENDED'
  | 'CANCELLED';

export interface Team {
  id: number;
  competition_code: CompetitionCode;
  name: string;
  short_name: string;
  tla: string;
  crest: string | null;
  venue: string | null;
  lat: number | null;
  lng: number | null;
}

export interface MatchRow {
  id: number;
  competition_code: CompetitionCode;
  season: number;
  matchday: number | null;
  utc_date: string;
  status: MatchStatus;
  minute: number | null;
  home_team_id: number;
  away_team_id: number;
  home_score: number | null;
  away_score: number | null;
}

export interface Match extends MatchRow {
  home_team: Team;
  away_team: Team;
}

export type MatchEventType = 'KICK_OFF' | 'GOAL' | 'HALF_TIME' | 'FULL_TIME';

export interface MatchEvent {
  id: number;
  match_id: number;
  type: MatchEventType;
  team_id: number | null;
  home_score: number | null;
  away_score: number | null;
  created_at: string;
}

export interface Standing {
  competition_code: CompetitionCode;
  team_id: number;
  position: number;
  played: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  form: string | null;
  team: Team;
}

export interface Scorer {
  competition_code: CompetitionCode;
  player_id: number;
  player_name: string;
  nationality: string | null;
  team_id: number;
  goals: number;
  assists: number | null;
  penalties: number | null;
  played_matches: number | null;
  team: Team;
}

export interface NewsItem {
  link: string;
  title: string;
  source: string;
  published_at: string;
}

export interface Profile {
  id: string;
  username: string;
  favorite_team_id: number | null;
}

export interface ChatMessage {
  id: number;
  user_id: string;
  body: string;
  created_at: string;
  profile: Pick<Profile, 'username' | 'favorite_team_id'>;
}

export type PredictionPick = 'HOME' | 'DRAW' | 'AWAY';

export interface PredictionTotals {
  match_id: number;
  home: number;
  draw: number;
  away: number;
}

export interface LeaderboardRow {
  user_id: string;
  username: string;
  predictions: number;
  correct: number;
  points: number;
}
