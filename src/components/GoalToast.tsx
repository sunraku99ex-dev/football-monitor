import { useQueryClient } from '@tanstack/react-query';
import type { Match, MatchEvent } from '../lib/types';

export function GoalToast({ event, onClose }: { event: MatchEvent; onClose: () => void }) {
  const queryClient = useQueryClient();
  const match = queryClient.getQueryData<Match[]>(['matches', 'window'])?.find((m) => m.id === event.match_id);
  if (!match) return null;
  const scorer = event.team_id === match.home_team.id ? match.home_team : match.away_team;

  return (
    <div
      onClick={onClose}
      className="fixed bottom-6 right-6 z-[1200] rounded-xl bg-slate-950 shadow-lg cursor-pointer max-w-sm"
    >
      <div className="goal-flash border rounded-xl px-5 py-4">
        <div className="text-xs font-mono text-emerald-300 font-bold">⚽ GOAL – {scorer.short_name}</div>
        <div className="text-lg font-black font-heading text-white">
          {match.home_team.short_name} {event.home_score}-{event.away_score} {match.away_team.short_name}
        </div>
      </div>
    </div>
  );
}
