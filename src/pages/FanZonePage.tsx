import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';
import { useTeams } from '../lib/queries';
import { PageHeader } from '../components/PageHeader';
import { Predictions } from '../components/fan/Predictions';
import { Chat } from '../components/fan/Chat';
import { Leaderboard } from '../components/fan/Leaderboard';

function FavoriteClubPicker() {
  const { profile } = useAuth();
  const { data: teams = [] } = useTeams();
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: async (teamId: number | null) => {
      const { error } = await supabase.from('profiles').update({ favorite_team_id: teamId }).eq('id', profile!.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['chat'] });
    },
  });

  if (!profile) return null;

  return (
    <label className="text-xs font-mono text-slate-400 flex items-center gap-2">
      YOUR CLUB
      <select
        value={profile.favorite_team_id ?? ''}
        onChange={(e) => save.mutate(e.target.value ? Number(e.target.value) : null)}
        className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
      >
        <option value="">None</option>
        {teams.map((t) => (
          <option key={t.id} value={t.id}>
            {t.short_name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FanZonePage() {
  return (
    <div className="py-8 px-4 lg:px-8 max-w-7xl mx-auto space-y-6">
      <PageHeader kicker="REAL-TIME COMMUNITY" title="FAN ZONE">
        <FavoriteClubPicker />
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <Predictions />
          <Leaderboard />
        </div>
        <div className="lg:col-span-7">
          <Chat />
        </div>
      </div>
    </div>
  );
}
