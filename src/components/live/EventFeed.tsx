import { Link } from 'react-router';
import { Radio } from 'lucide-react';
import { useEvents, type EventWithMatch } from '../../lib/queries';
import { describeEvent } from '../../lib/events';
import { timeAgo } from '../../lib/format';
import { Panel, QueryState } from '../ui/Panel';
import { Crest } from '../ui/Crest';

const STYLE: Record<EventWithMatch['type'], string> = {
  GOAL: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/40',
  KICK_OFF: 'bg-slate-900 text-slate-200 border-slate-800',
  HALF_TIME: 'bg-slate-900 text-slate-300 border-slate-800',
  FULL_TIME: 'bg-slate-900 text-white border-slate-700',
};

export function EventFeed() {
  const { data: events = [], isPending, error } = useEvents();

  return (
    <Panel icon={Radio} title="Live event feed" className="h-full">
      <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
        <QueryState
          isPending={isPending}
          error={error}
          isEmpty={events.length === 0}
          empty="No events yet. Goals, kick-offs and full-time results appear here as they happen."
        >
          {events.map((event) => (
            <Link
              key={event.id}
              to={`/match/${event.match_id}`}
              className={`block p-3 rounded-lg border text-xs hover:border-slate-500 ${STYLE[event.type]}`}
            >
              <div className="flex items-center justify-between mb-1 font-mono text-[10px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Crest team={event.match.home_team} size={14} />
                  <Crest team={event.match.away_team} size={14} />
                </span>
                <span>{timeAgo(event.created_at)}</span>
              </div>
              <p className="font-semibold leading-relaxed">{describeEvent(event, event.match)}</p>
            </Link>
          ))}
        </QueryState>
      </div>
    </Panel>
  );
}
