import { Link } from 'react-router';
import { ArrowDown, ArrowUp } from 'lucide-react';
import type { CompetitionCode } from '../../lib/types';
import { useSeasonMatches, useStandings } from '../../lib/queries';
import { nextMatch, positionChanges, recentMatches, resultFor } from '../../lib/tableMath';
import { scoreLabel } from '../../lib/format';
import { QueryState } from '../ui/Panel';
import { Crest } from '../ui/Crest';
import { ResultChip } from '../matches/ResultChip';

const CHAMPIONS_LEAGUE_PLACES = 4;
const RELEGATION_PLACES = 3;

interface StandingsTableProps {
  competition: CompetitionCode;
  /** Show only the top `limit` rows in a compact layout. */
  limit?: number;
  /** Show only these teams in a compact layout (e.g. the two teams of a match). */
  teamIds?: number[];
}

function Movement({ change }: { change: number | undefined }) {
  if (!change) return <span className="w-6 text-center text-slate-600">–</span>;
  const Icon = change > 0 ? ArrowUp : ArrowDown;
  return (
    <span
      title={`${change > 0 ? 'Up' : 'Down'} ${Math.abs(change)} since the start of the latest round`}
      className={`w-6 flex items-center text-[10px] ${change > 0 ? 'text-emerald-400' : 'text-red-400'}`}
    >
      <Icon className="w-3 h-3" />
      {Math.abs(change)}
    </span>
  );
}

export function StandingsTable({ competition, limit, teamIds }: StandingsTableProps) {
  const { data = [], isPending, error } = useStandings(competition);
  const compact = limit !== undefined || teamIds !== undefined;
  const { data: matches = [] } = useSeasonMatches(competition, !compact);

  let rows = data;
  if (teamIds) rows = data.filter((r) => teamIds.includes(r.team_id));
  if (limit) rows = rows.slice(0, limit);
  const changes = compact ? new Map<number, number>() : positionChanges(matches);
  const zone = (position: number) =>
    position <= CHAMPIONS_LEAGUE_PLACES
      ? 'border-l-emerald-500'
      : position > data.length - RELEGATION_PLACES
        ? 'border-l-red-500'
        : 'border-l-transparent';

  return (
    <QueryState isPending={isPending} error={error} isEmpty={rows.length === 0} empty="The table appears after the first data sync.">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="pb-2 pl-2">#</th>
              <th className="pb-2">CLUB</th>
              <th className="pb-2 px-1.5 text-right">P</th>
              {!compact && (
                <>
                  <th className="pb-2 px-1.5 text-right hidden sm:table-cell">W</th>
                  <th className="pb-2 px-1.5 text-right hidden sm:table-cell">D</th>
                  <th className="pb-2 px-1.5 text-right hidden sm:table-cell">L</th>
                  <th className="pb-2 px-1.5 text-right hidden md:table-cell">GF</th>
                  <th className="pb-2 px-1.5 text-right hidden md:table-cell">GA</th>
                </>
              )}
              <th className="pb-2 px-1.5 text-right">GD</th>
              <th className="pb-2 px-1.5 text-right">PTS</th>
              {!compact && (
                <>
                  <th className="pb-2 pl-5 hidden lg:table-cell">FORM</th>
                  <th className="pb-2 pl-3 hidden lg:table-cell">NEXT</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {rows.map((row) => {
              const next = compact ? undefined : nextMatch(matches, row.team_id);
              const nextOpponent = next && (next.home_team_id === row.team_id ? next.away_team : next.home_team);
              const highlighted = teamIds?.includes(row.team_id);
              return (
                <tr key={row.team_id} className={highlighted ? 'bg-slate-800/40' : 'hover:bg-slate-900/60'}>
                  <td className={`py-2 pl-2 border-l-2 ${compact ? 'border-l-transparent' : zone(row.position)}`}>
                    <span className="flex items-center gap-1.5">
                      <span className="w-5 text-slate-300 font-bold">{row.position}</span>
                      {!compact && <Movement change={changes.get(row.team_id)} />}
                    </span>
                  </td>
                  <td className="py-2">
                    <span className="flex items-center gap-2 font-bold text-white">
                      <Crest team={row.team} size={16} />
                      {row.team.short_name}
                    </span>
                  </td>
                  <td className="py-2 px-1.5 text-right text-slate-300">{row.played}</td>
                  {!compact && (
                    <>
                      <td className="py-2 px-1.5 text-right text-slate-300 hidden sm:table-cell">{row.won}</td>
                      <td className="py-2 px-1.5 text-right text-slate-300 hidden sm:table-cell">{row.draw}</td>
                      <td className="py-2 px-1.5 text-right text-slate-300 hidden sm:table-cell">{row.lost}</td>
                      <td className="py-2 px-1.5 text-right text-slate-300 hidden md:table-cell">{row.goals_for}</td>
                      <td className="py-2 px-1.5 text-right text-slate-300 hidden md:table-cell">{row.goals_against}</td>
                    </>
                  )}
                  <td className="py-2 px-1.5 text-right text-slate-300">
                    {row.goal_difference > 0 ? `+${row.goal_difference}` : row.goal_difference}
                  </td>
                  <td className="py-2 px-1.5 text-right font-black text-white">{row.points}</td>
                  {!compact && (
                    <>
                      <td className="py-2 pl-5 hidden lg:table-cell">
                        <span className="flex gap-1">
                          {recentMatches(matches, row.team_id)
                            .reverse()
                            .map((m) => (
                              <Link key={m.id} to={`/match/${m.id}`}>
                                <ResultChip
                                  result={resultFor(m, row.team_id)}
                                  title={`${m.home_team.short_name} ${scoreLabel(m)} ${m.away_team.short_name}`}
                                />
                              </Link>
                            ))}
                        </span>
                      </td>
                      <td className="py-2 pl-3 hidden lg:table-cell">
                        {next && nextOpponent && (
                          <Link to={`/match/${next.id}`} title={`Next: ${next.home_team.short_name} vs ${next.away_team.short_name}`}>
                            <Crest team={nextOpponent} size={18} />
                          </Link>
                        )}
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!compact && (
        <div className="flex flex-wrap gap-4 pt-3 text-[10px] font-mono text-slate-400">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm" /> Champions League places</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-red-500 rounded-sm" /> Relegation</span>
          <span>Form: last 5 matches, oldest first</span>
        </div>
      )}
    </QueryState>
  );
}
