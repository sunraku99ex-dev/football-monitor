import { Link } from 'react-router';
import { Target } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { useMyPredictions, usePredictionTotals, useWindowMatches } from '../../lib/queries';
import { isOpenForPredictions, usePredict } from '../../lib/predictions';
import { COMPETITIONS, formatDay, formatTime } from '../../lib/format';
import type { Match, PredictionPick, PredictionTotals } from '../../lib/types';
import { Panel, QueryState } from '../ui/Panel';
import { Crest } from '../ui/Crest';

export function Predictions() {
  const { session } = useAuth();
  const matches = useWindowMatches();
  const { data: totals = [] } = usePredictionTotals();
  const { data: mine = [] } = useMyPredictions(session?.user.id);
  const predict = usePredict();

  const upcoming = (matches.data ?? []).filter(isOpenForPredictions);

  return (
    <Panel
      icon={Target}
      title="Predict the result"
      right={<span className="text-[10px] font-mono text-slate-400">3 pts per correct pick</span>}
    >
      {!session && (
        <p className="text-xs text-slate-400 mb-3">
          <Link to="/login" className="text-emerald-300 underline">Sign in</Link> to make predictions and join the leaderboard.
        </p>
      )}
      {predict.error && <p className="text-xs text-red-300 mb-3">{predict.error.message}</p>}
      <div className="space-y-3 overflow-y-auto max-h-[520px] pr-1">
        <QueryState
          isPending={matches.isPending}
          error={matches.error}
          isEmpty={upcoming.length === 0}
          empty="No upcoming matches in the next 2 weeks."
        >
          {upcoming.map((match) => (
            <div key={match.id} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>{COMPETITIONS[match.competition_code].short}</span>
                <span>
                  {formatDay(match.utc_date)} · {formatTime(match.utc_date)}
                </span>
              </div>
              <Link to={`/match/${match.id}`} className="flex items-center justify-between text-xs font-bold text-white hover:text-emerald-300">
                <span className="flex items-center gap-2">
                  <Crest team={match.home_team} /> {match.home_team.short_name}
                </span>
                <span className="flex items-center gap-2">
                  {match.away_team.short_name} <Crest team={match.away_team} />
                </span>
              </Link>
              <PredictionButtons
                match={match}
                totals={totals.find((t) => t.match_id === match.id)}
                myPick={mine.find((p) => p.match_id === match.id)?.pick}
                disabled={!session || predict.isPending}
                onPick={(pick) => predict.mutate({ matchId: match.id, pick })}
              />
            </div>
          ))}
        </QueryState>
      </div>
    </Panel>
  );
}

/** Home / draw / away buttons that also show how fans have voted so far. */
export function PredictionButtons({
  match,
  totals,
  myPick,
  disabled,
  onPick,
}: {
  match: Match;
  totals?: PredictionTotals;
  myPick?: PredictionPick;
  disabled: boolean;
  onPick: (pick: PredictionPick) => void;
}) {
  const counts = { HOME: totals?.home ?? 0, DRAW: totals?.draw ?? 0, AWAY: totals?.away ?? 0 };
  const total = counts.HOME + counts.DRAW + counts.AWAY;
  const options: { pick: PredictionPick; label: string }[] = [
    { pick: 'HOME', label: match.home_team.tla },
    { pick: 'DRAW', label: 'DRAW' },
    { pick: 'AWAY', label: match.away_team.tla },
  ];

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        {options.map(({ pick, label }) => {
          const percent = total ? Math.round((counts[pick] / total) * 100) : 0;
          const chosen = myPick === pick;
          return (
            <button
              key={pick}
              disabled={disabled}
              onClick={() => onPick(pick)}
              className={`relative overflow-hidden px-2 py-1.5 rounded-lg border text-[11px] font-mono font-bold disabled:cursor-not-allowed ${
                chosen ? 'border-emerald-500 text-white' : 'border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <span className="absolute inset-y-0 left-0 bg-emerald-500/20 transition-all duration-700" style={{ width: `${percent}%` }} />
              <span className="relative">
                {label} · {percent}%
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-[10px] font-mono text-slate-500 text-right">
        {total} {total === 1 ? 'prediction' : 'predictions'}
      </p>
    </div>
  );
}
