import type { CompetitionCode } from '../../lib/types';
import { useScorers } from '../../lib/queries';
import { QueryState } from '../ui/Panel';
import { Crest } from '../ui/Crest';

export function TopScorers({ competition, limit = 10 }: { competition: CompetitionCode; limit?: number }) {
  const { data = [], isPending, error } = useScorers(competition);
  const rows = data.slice(0, limit);
  const max = Math.max(1, ...rows.map((r) => r.goals + (r.assists ?? 0)));

  return (
    <QueryState isPending={isPending} error={error} isEmpty={rows.length === 0} empty="Top scorers appear after the first data sync.">
      <ol className="space-y-2.5">
        {rows.map((row, i) => (
          <li key={row.player_id} className="text-xs font-mono space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 min-w-0">
                <span className="text-slate-500 w-4">{i + 1}</span>
                <Crest team={row.team} size={16} />
                <span className="font-bold text-white truncate">{row.player_name}</span>
              </span>
              <span className="shrink-0 text-slate-300">
                <b className="text-emerald-400">{row.goals}</b> G · <b className="text-slate-200">{row.assists ?? 0}</b> A
              </span>
            </div>
            <div className="flex h-1.5 rounded-full overflow-hidden bg-slate-800 ml-6">
              <div className="bg-emerald-500" style={{ width: `${(row.goals / max) * 100}%` }} />
              <div className="bg-slate-500" style={{ width: `${((row.assists ?? 0) / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ol>
    </QueryState>
  );
}
