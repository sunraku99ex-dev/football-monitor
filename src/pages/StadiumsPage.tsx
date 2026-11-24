import { useState } from 'react';
import { useTeams } from '../lib/queries';
import { COMPETITIONS } from '../lib/format';
import type { CompetitionCode, Team } from '../lib/types';
import { PageHeader } from '../components/PageHeader';
import { StadiumMap, type MapPoint } from '../components/map/StadiumMap';
import { Crest } from '../components/ui/Crest';
import { QueryState } from '../components/ui/Panel';

function toPoint(team: Team): MapPoint | null {
  if (team.lat === null || team.lng === null) return null;
  return {
    id: team.id,
    lat: team.lat,
    lng: team.lng,
    label: team.tla,
    popup: (
      <div className="flex items-center gap-3 min-w-[180px]">
        <Crest team={team} size={36} />
        <div>
          <div className="text-sm font-extrabold">{team.name}</div>
          <div className="text-xs text-emerald-400 font-mono">{team.venue}</div>
        </div>
      </div>
    ),
  };
}

export function StadiumsPage() {
  const { data: teams = [], isPending, error } = useTeams();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const points = teams.map(toPoint).filter((p) => p !== null);

  return (
    <div className="py-8 px-4 lg:px-8 max-w-7xl mx-auto space-y-6">
      <PageHeader kicker={`${teams.length} CLUBS`} title="STADIUM MAP" />

      <div className="h-[520px]">
        <StadiumMap title="PREMIER LEAGUE & LA LIGA GROUNDS" points={points} selectedId={selectedId} onSelect={setSelectedId} />
      </div>

      <QueryState isPending={isPending} error={error} isEmpty={teams.length === 0} empty="Clubs appear after the first data sync.">
        {(Object.keys(COMPETITIONS) as CompetitionCode[]).map((code) => (
          <section key={code} className="space-y-3">
            <h2 className="text-lg font-extrabold font-heading text-white">
              {COMPETITIONS[code].name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {teams
                .filter((t) => t.competition_code === code)
                .map((team) => (
                  <button
                    key={team.id}
                    onClick={() => {
                      setSelectedId(team.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    disabled={team.lat === null}
                    className="card card-interactive p-3 flex items-center gap-3 text-left disabled:opacity-60 disabled:cursor-default"
                  >
                    <Crest team={team} size={32} />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-white truncate">{team.short_name}</span>
                      <span className="block text-xs text-slate-400 font-mono truncate">{team.venue ?? 'Venue unknown'}</span>
                    </span>
                  </button>
                ))}
            </div>
          </section>
        ))}
      </QueryState>
    </div>
  );
}
