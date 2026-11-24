import { Link } from 'react-router';
import { ChevronRight, MapPin } from 'lucide-react';
import type { Match, Team } from '../../lib/types';
import { COMPETITIONS, formatDay, isLive, statusLabel } from '../../lib/format';
import { Crest } from '../ui/Crest';

interface MatchCardProps {
  match: Match;
  selected?: boolean;
  showDate?: boolean;
  /** When set, clicking the card selects it (e.g. on the map) and a separate link opens the match page. */
  onSelect?: (match: Match) => void;
}

function TeamLine({ team, score, lost }: { team: Team; score: number | null; lost: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-2 text-sm ${lost ? 'text-slate-400' : 'text-white font-semibold'}`}>
      <span className="flex items-center gap-2 min-w-0">
        <Crest team={team} />
        <span className="truncate">{team.short_name}</span>
      </span>
      {score !== null && <span className="font-mono font-bold">{score}</span>}
    </div>
  );
}

export function MatchCard({ match, selected = false, showDate = false, onSelect }: MatchCardProps) {
  const live = isLive(match.status);
  const hasScore = match.home_score !== null && match.away_score !== null;
  const homeLost = hasScore && match.home_score! < match.away_score!;
  const awayLost = hasScore && match.away_score! < match.home_score!;
  const href = `/match/${match.id}`;
  const className = `block p-3.5 rounded-xl border transition-colors space-y-2.5 ${
    selected ? 'bg-slate-900 border-emerald-500' : 'bg-[#0d1422] border-slate-800 hover:border-slate-600'
  }`;

  const body = (
    <>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="text-slate-400">
          {COMPETITIONS[match.competition_code].short}
          {match.matchday ? ` · MD ${match.matchday}` : ''}
        </span>
        {live ? (
          <span className="flex items-center gap-1.5 font-bold text-emerald-400">
            <span className="live-pulse"></span> {statusLabel(match)}
          </span>
        ) : (
          <span className="text-slate-300">
            {showDate && `${formatDay(match.utc_date)} · `}
            {statusLabel(match)}
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <TeamLine team={match.home_team} score={match.home_score} lost={homeLost} />
        <TeamLine team={match.away_team} score={match.away_score} lost={awayLost} />
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 font-mono">
        <span className="flex items-center gap-1.5 truncate">
          {match.home_team.venue && (
            <>
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">{match.home_team.venue}</span>
            </>
          )}
        </span>
        {onSelect && (
          <Link
            to={href}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 flex items-center text-emerald-400 hover:text-emerald-300"
          >
            Details <ChevronRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    </>
  );

  if (onSelect) {
    return (
      <div onClick={() => onSelect(match)} className={`${className} cursor-pointer`}>
        {body}
      </div>
    );
  }
  return (
    <Link to={href} className={className}>
      {body}
    </Link>
  );
}
