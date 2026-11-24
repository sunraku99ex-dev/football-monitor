import { useMutation, useQueryClient } from '@tanstack/react-query';
import confetti from 'canvas-confetti';
import { supabase } from './supabase';
import { useAuth } from './auth-context';
import { isUpcoming } from './format';
import type { Match, PredictionPick } from './types';

/** Predictions are accepted until kick-off (the database enforces the same rule). */
export const isOpenForPredictions = (match: Match) => isUpcoming(match.status) && new Date(match.utc_date) > new Date();

/** Saves (or changes) the signed-in user's prediction for a match. */
export function usePredict() {
  const { session } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ matchId, pick }: { matchId: number; pick: PredictionPick }) => {
      const { error } = await supabase
        .from('predictions')
        .upsert({ match_id: matchId, user_id: session?.user.id, pick }, { onConflict: 'match_id,user_id' });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
      queryClient.invalidateQueries({ queryKey: ['predictions'] });
    },
  });
}
