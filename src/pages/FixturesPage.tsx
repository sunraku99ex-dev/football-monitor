import { useState } from 'react';
import { useSeasonMatches } from '../lib/queries';
import type { CompetitionCode, Match } from '../lib/types';
import { isUpcoming } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { MatchCard } from '../components/matches/MatchCard';
import { QueryState, Tabs } from '../components/ui/Panel';

/** The matchday to open first: the earliest one that still has unplayed matches. */
function currentMatchday(matches: Match[]): number {
  const next = matches.find((m) => isUpcoming(m.status) || m.status === 'IN_PLAY' || m.status === 'PAUSED');
  return next?.matchday ?? matches.at(-1)?.matchday ?? 1;
}

export function FixturesPage() {
  const [competition, setCompetition] = useState<CompetitionCode>('PL');
  const { data: matches = [], isPending, error } = useSeasonMatches(competition);
  const [chosenMatchday, setMatchday] = useState<number | null>(null);

  const matchdays = [...new Set(matches.map((m) => m.matchday).filter((d) => d !== null))];
  const matchday = chosenMatchday ?? currentMatchday(matches);
  const shown = matches.filter((m) => m.matchday === matchday);

  return (
    <div className="py-8 px-4 lg:px-8 max-w-7xl mx-auto space-y-6">
      <PageHeader kicker="FULL SEASON SCHEDULE" title="FIXTURES & RESULTS">
        <Tabs
          options={[
            { value: 'PL', label: 'PREMIER LEAGUE' },
            { value: 'PD', label: 'LA LIGA' },
          ]}
          value={competition}
          onChange={(c) => {
            setCompetition(c);
            setMatchday(null);
          }}
        />
      </PageHeader>

      <QueryState isPending={isPending} error={error} isEmpty={matches.length === 0} empty="Fixtures appear after the first data sync.">
        <div className="flex gap-1.5 overflow-x-auto pb-2">
          {matchdays.map((d) => (
            <button
              key={d}
              onClick={() => setMatchday(d)}
              className={`shrink-0 w-10 py-1.5 rounded-lg text-xs font-mono font-bold border ${
                d === matchday
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <h2 className="text-sm font-mono font-bold text-slate-300">MATCHDAY {matchday}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {shown.map((match) => (
            <MatchCard key={match.id} match={match} showDate />
          ))}
        </div>
      </QueryState>
    </div>
  );
}
