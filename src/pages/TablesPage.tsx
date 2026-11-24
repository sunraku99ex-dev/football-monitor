import { useState } from 'react';
import { Medal, Trophy } from 'lucide-react';
import type { CompetitionCode } from '../lib/types';
import { COMPETITIONS } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { StandingsTable } from '../components/tables/StandingsTable';
import { TopScorers } from '../components/tables/TopScorers';
import { Panel, Tabs } from '../components/ui/Panel';

export function TablesPage() {
  const [competition, setCompetition] = useState<CompetitionCode>('PL');

  return (
    <div className="py-8 px-4 lg:px-8 max-w-7xl mx-auto space-y-6">
      <PageHeader kicker="UPDATED EVERY HOUR" title="TABLES & TOP SCORERS">
        <Tabs
          options={[
            { value: 'PL', label: 'PREMIER LEAGUE' },
            { value: 'PD', label: 'LA LIGA' },
          ]}
          value={competition}
          onChange={setCompetition}
        />
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Panel icon={Trophy} title={COMPETITIONS[competition].name} className="lg:col-span-8">
          <StandingsTable competition={competition} />
        </Panel>
        <Panel icon={Medal} title="Top scorers" className="lg:col-span-4">
          <TopScorers competition={competition} limit={15} />
        </Panel>
      </div>
    </div>
  );
}
