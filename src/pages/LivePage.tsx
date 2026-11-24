import { useState } from 'react';
import { Link } from 'react-router';
import { Medal, Radio, Trophy } from 'lucide-react';
import { useWindowMatches } from '../lib/queries';
import { COMPETITIONS, dayKey, isLive, isUpcoming, scoreLabel, statusLabel } from '../lib/format';
import type { CompetitionCode, CompetitionFilter, Match } from '../lib/types';
import { PageHeader } from '../components/PageHeader';
import { MatchCard } from '../components/matches/MatchCard';
import { StadiumMap, type MapPoint } from '../components/map/StadiumMap';
import { EventFeed } from '../components/live/EventFeed';
import { StandingsTable } from '../components/tables/StandingsTable';
import { TopScorers } from '../components/tables/TopScorers';
import { Panel, QueryState, Tabs } from '../components/ui/Panel';

type View = 'today' | 'upcoming' | 'results';

const COMPETITION_TABS: { value: CompetitionFilter; label: string }[] = [
  { value: 'ALL', label: 'ALL' },
  { value: 'PL', label: 'EPL' },
  { value: 'PD', label: 'LA LIGA' },
];

function matchesForView(matches: Match[], view: View): Match[] {
  const today = dayKey(new Date().toISOString());
  if (view === 'today') return matches.filter((m) => isLive(m.status) || dayKey(m.utc_date) === today);
  if (view === 'upcoming') return matches.filter((m) => isUpcoming(m.status) && dayKey(m.utc_date) !== today);
  return matches.filter((m) => m.status === 'FINISHED').reverse();
}

function toPoint(match: Match): MapPoint | null {
  const { home_team: home, away_team: away } = match;
  if (home.lat === null || home.lng === null) return null;
  return {
    id: match.id,
    lat: home.lat,
    lng: home.lng,
    live: isLive(match.status),
    label: isLive(match.status)
      ? `${home.tla} ${scoreLabel(match)} ${away.tla} · ${statusLabel(match)}`
      : `${home.tla} ${scoreLabel(match)} ${away.tla}`,
    popup: (
      <div className="space-y-1 min-w-[180px]">
        <div className="text-xs font-mono text-slate-400 font-bold">{home.venue}</div>
        <div className="text-sm font-extrabold">
          {home.short_name} {scoreLabel(match)} {away.short_name}
        </div>
        <div className="text-xs text-slate-400">
          {COMPETITIONS[match.competition_code].name} · {statusLabel(match)}
        </div>
        <Link to={`/match/${match.id}`} className="block text-xs font-mono !text-emerald-400">
          Match details →
        </Link>
      </div>
    ),
  };
}

export function LivePage() {
  const { data: matches = [], isPending, error } = useWindowMatches();
  const [competition, setCompetition] = useState<CompetitionFilter>('ALL');
  const [tableCompetition, setTableCompetition] = useState<CompetitionCode>('PL');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const filtered = competition === 'ALL' ? matches : matches.filter((m) => m.competition_code === competition);
  const hasToday = matchesForView(filtered, 'today').length > 0;
  const [chosenView, setView] = useState<View | null>(null);
  const view = chosenView ?? (hasToday ? 'today' : 'upcoming');
  const shown = matchesForView(filtered, view);
  const points = shown.map(toPoint).filter((p) => p !== null);

  return (
    <div className="py-6 px-4 lg:px-8 max-w-7xl mx-auto space-y-6">
      <PageHeader kicker="SCORES UPDATE EVERY 2 MINUTES" title="WAR ROOM">
        <Tabs options={COMPETITION_TABS} value={competition} onChange={setCompetition} />
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 max-h-[480px] lg:h-[480px]">
          <EventFeed />
        </div>

        <div className="lg:col-span-5 h-[420px] lg:h-[480px]">
          <StadiumMap title="MATCHES BY STADIUM" points={points} selectedId={selectedId} onSelect={setSelectedId} />
        </div>

        <div className="lg:col-span-4 max-h-[560px] lg:h-[480px]">
          <Panel
            icon={Radio}
            title="Matches"
            className="h-full"
            right={
              <Tabs
                options={[
                  { value: 'today', label: 'TODAY' },
                  { value: 'upcoming', label: 'NEXT' },
                  { value: 'results', label: 'RESULTS' },
                ]}
                value={view}
                onChange={setView}
              />
            }
          >
            <div className="space-y-3 overflow-y-auto pr-1 flex-1">
              <QueryState isPending={isPending} error={error} isEmpty={shown.length === 0} empty="No matches here right now.">
                {shown.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    showDate={view !== 'today'}
                    selected={match.id === selectedId}
                    onSelect={(m) => setSelectedId(m.id)}
                  />
                ))}
              </QueryState>
            </div>
          </Panel>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel
          icon={Trophy}
          title="Table – top 6"
          right={
            <Tabs
              options={[
                { value: 'PL', label: 'EPL' },
                { value: 'PD', label: 'LA LIGA' },
              ]}
              value={tableCompetition}
              onChange={setTableCompetition}
            />
          }
        >
          <StandingsTable competition={tableCompetition} limit={6} />
        </Panel>
        <Panel icon={Medal} title={`Top scorers – ${COMPETITIONS[tableCompetition].name}`}>
          <TopScorers competition={tableCompetition} limit={6} />
        </Panel>
      </div>
    </div>
  );
}
