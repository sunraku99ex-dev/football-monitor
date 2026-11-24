import { Trophy } from 'lucide-react';
import { useLeaderboard } from '../../lib/queries';
import { Panel, QueryState } from '../ui/Panel';

export function Leaderboard() {
  const { data = [], isPending, error } = useLeaderboard();

  return (
    <Panel icon={Trophy} title="Prediction leaderboard">
      <QueryState isPending={isPending} error={error} isEmpty={data.length === 0} empty="Points appear when predicted matches finish.">
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="text-slate-400 border-b border-slate-800">
              <th className="pb-2 text-left">#</th>
              <th className="pb-2 text-left">FAN</th>
              <th className="pb-2 text-right">CORRECT</th>
              <th className="pb-2 text-right">PTS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {data.map((row, i) => (
              <tr key={row.user_id}>
                <td className="py-2 text-slate-500">{i + 1}</td>
                <td className="py-2 font-bold text-white">{row.username}</td>
                <td className="py-2 text-right text-slate-300">
                  {row.correct}/{row.predictions}
                </td>
                <td className="py-2 text-right font-black text-emerald-400">{row.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </QueryState>
    </Panel>
  );
}
