import { useQuery } from '@tanstack/react-query';
import { supabase } from './supabase';
import type {
  ChatMessage,
  CompetitionCode,
  LeaderboardRow,
  Match,
  MatchEvent,
  NewsItem,
  PredictionPick,
  PredictionTotals,
  Scorer,
  Standing,
  Team,
} from './types';

export const MATCH_SELECT = '*, home_team:teams!home_team_id(*), away_team:teams!away_team_id(*)';
const DAY = 24 * 60 * 60 * 1000;

function rows<T>({ data, error }: { data: unknown; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data as T;
}

/**
 * Matches from 3 days ago to 14 days ahead. The live sync updates the next 7 days every 2 minutes;
 * later matches come from the hourly full sync, so international breaks still show the next round.
 */
export const useWindowMatches = () =>
  useQuery({
    queryKey: ['matches', 'window'],
    queryFn: async () =>
      rows<Match[]>(
        await supabase
          .from('matches')
          .select(MATCH_SELECT)
          .gte('utc_date', new Date(Date.now() - 3 * DAY).toISOString())
          .lte('utc_date', new Date(Date.now() + 14 * DAY).toISOString())
          .order('utc_date'),
      ),
  });

export const useSeasonMatches = (competition: CompetitionCode, enabled = true) =>
  useQuery({
    queryKey: ['matches', 'season', competition],
    enabled,
    queryFn: async () =>
      rows<Match[]>(
        await supabase.from('matches').select(MATCH_SELECT).eq('competition_code', competition).order('utc_date'),
      ),
  });

export const useMatch = (id: number) =>
  useQuery({
    queryKey: ['match', id],
    queryFn: async () => rows<Match | null>(await supabase.from('matches').select(MATCH_SELECT).eq('id', id).maybeSingle()),
  });

export const useMatchEvents = (matchId: number) =>
  useQuery({
    queryKey: ['events', 'match', matchId],
    queryFn: async () =>
      rows<MatchEvent[]>(await supabase.from('match_events').select('*').eq('match_id', matchId).order('created_at')),
  });

export type EventWithMatch = MatchEvent & { match: Match };

export const useEvents = () =>
  useQuery({
    queryKey: ['events'],
    queryFn: async () =>
      rows<EventWithMatch[]>(
        await supabase
          .from('match_events')
          .select(`*, match:matches(${MATCH_SELECT})`)
          .order('created_at', { ascending: false })
          .limit(40),
      ),
  });

export const useStandings = (competition: CompetitionCode) =>
  useQuery({
    queryKey: ['standings', competition],
    queryFn: async () =>
      rows<Standing[]>(
        await supabase.from('standings').select('*, team:teams(*)').eq('competition_code', competition).order('position'),
      ),
  });

export const useScorers = (competition: CompetitionCode) =>
  useQuery({
    queryKey: ['scorers', competition],
    queryFn: async () =>
      rows<Scorer[]>(
        await supabase
          .from('scorers')
          .select('*, team:teams(*)')
          .eq('competition_code', competition)
          .order('goals', { ascending: false })
          .limit(20),
      ),
  });

export const useTeams = () =>
  useQuery({
    queryKey: ['teams'],
    queryFn: async () => rows<Team[]>(await supabase.from('teams').select('*').order('name')),
    staleTime: Infinity,
  });

export const useNews = () =>
  useQuery({
    queryKey: ['news'],
    queryFn: async () =>
      rows<NewsItem[]>(await supabase.from('news').select('*').order('published_at', { ascending: false }).limit(30)),
    refetchInterval: 10 * 60 * 1000,
  });

export const useChat = () =>
  useQuery({
    queryKey: ['chat'],
    queryFn: async () =>
      rows<ChatMessage[]>(
        await supabase
          .from('chat_messages')
          .select('*, profile:profiles(username, favorite_team_id)')
          .order('created_at', { ascending: false })
          .limit(50),
      ),
  });

export const usePredictionTotals = () =>
  useQuery({
    queryKey: ['predictions', 'totals'],
    queryFn: async () => rows<PredictionTotals[]>(await supabase.from('prediction_totals').select('*')),
  });

export const useMyPredictions = (userId: string | undefined) =>
  useQuery({
    queryKey: ['predictions', 'mine', userId],
    enabled: !!userId,
    queryFn: async () =>
      rows<{ match_id: number; pick: PredictionPick }[]>(
        await supabase.from('predictions').select('match_id, pick').eq('user_id', userId!),
      ),
  });

export const useLeaderboard = () =>
  useQuery({
    queryKey: ['predictions', 'leaderboard'],
    queryFn: async () =>
      rows<LeaderboardRow[]>(
        await supabase
          .from('prediction_leaderboard')
          .select('*')
          .order('points', { ascending: false })
          .order('predictions')
          .limit(20),
      ),
  });

export const useFanCount = () =>
  useQuery({
    queryKey: ['profiles', 'count'],
    queryFn: async () => {
      const { count, error } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      if (error) throw new Error(error.message);
      return count ?? 0;
    },
  });
