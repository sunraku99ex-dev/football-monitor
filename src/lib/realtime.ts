import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from './supabase';
import type { Match, MatchEvent, MatchRow } from './types';

/**
 * Keeps the React Query cache in sync with database changes pushed by Supabase Realtime.
 * `onEvent` is called for every new match event (goal, kick-off, half-time, full-time).
 */
export function useRealtimeSync(onEvent: (event: MatchEvent) => void) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('football-monitor')
      .on<MatchRow>('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'matches' }, ({ new: row }) => {
        queryClient.setQueriesData<Match[]>({ queryKey: ['matches'] }, (matches) =>
          matches?.map((m) => (m.id === row.id ? { ...m, ...row } : m)),
        );
        queryClient.setQueryData<Match | null>(['match', row.id], (match) => match && { ...match, ...row });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'matches' }, () => {
        queryClient.invalidateQueries({ queryKey: ['matches'] });
      })
      .on<MatchEvent>('postgres_changes', { event: 'INSERT', schema: 'public', table: 'match_events' }, ({ new: event }) => {
        queryClient.invalidateQueries({ queryKey: ['events'] });
        if (event.type === 'FULL_TIME') queryClient.invalidateQueries({ queryKey: ['predictions', 'leaderboard'] });
        onEvent(event);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'predictions' }, () => {
        queryClient.invalidateQueries({ queryKey: ['predictions', 'totals'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, () => {
        queryClient.invalidateQueries({ queryKey: ['chat'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, onEvent]);
}
