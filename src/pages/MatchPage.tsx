import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, History, ListOrdered, MapPin, Radio, Target, TrendingUp } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { useMatch, useMatchEvents, useMyPredictions, usePredictionTotals, useSeasonMatches } from '../lib/queries';
import { isOpenForPredictions, usePredict } from '../lib/predictions';
import { meetings, recentMatches, resultFor } from '../lib/tableMath';
import { describeEvent } from '../lib/events';
import { COMPETITIONS, formatDay, formatTime, isLive, isUpcoming, scoreLabel, statusLabel, timeAgo } from '../lib/format';
import type { Match, Team } from '../lib/types';
import { Crest } from '../components/ui/Crest';
import { Panel, QueryState } from '../components/ui/Panel';
import { ResultChip } from '../components/matches/ResultChip';
import { PredictionButtons } from '../components/fan/Predictions';
import { StandingsTable } from '../components/tables/StandingsTable';

export function MatchPage() {
  const id = Number(useParams().id);
  const { data: match, isPending, error } = useMatch(id);
  const navigate = useNavigate();

  return (
    <div className="py-6 px-4 lg:px-8 max-w-6xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-white">
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </button>
      <QueryState isPending={isPending} error={error} isEmpty={!match} empty="Match not found.">
        {match && <MatchDetails match={match} />}
      </QueryState>
    </div>
  );
}

function MatchDetails({ match }: { match: Match }) {
  const { data: season = [] } = useSeasonMatches(match.competition_code);
  const live = isLive(match.status);
  const hasScore = match.home_score !== null && match.away_score !== null;
  const otherMeetings = meetings(season, match.home_team_id, match.away_team_id).filter((m) => m.id !== match.id);

  return (
    <>
      <section className="card p-5 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <span>
            {COMPETITIONS[match.competition_code].name}
            {match.matchday ? ` · Matchday ${match.matchday}` : ''}
          </span>
          <span>
            {formatDay(match.utc_date)} · {formatTime(match.utc_date)}
          </span>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <TeamHeader team={match.home_team} />
          <div className="text-center space-y-2">
            <div className="text-4xl sm:text-5xl font-black font-heading text-white">
              {hasScore ? scoreLabel(match) : formatTime(match.utc_date)}
            </div>
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
                live ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {live && <span className="live-pulse"></span>}
              {isUpcoming(match.status) ? 'Not started' : statusLabel(match)}
            </div>
          </div>
          <TeamHeader team={match.away_team} />
        </div>

        {match.home_team.venue && (
          <div className="flex items-center justify-center gap-1.5 text-xs font-mono text-slate-400">
            <MapPin className="w-3.5 h-3.5" /> {match.home_team.venue}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <WhoWillWin match={match} />
          {!isUpcoming(match.status) && <MatchEvents match={match} />}
          <Panel icon={History} title="Meetings this season">
            {otherMeetings.length === 0 ? (
              <p className="text-xs text-slate-400 font-mono">This is the only meeting between these teams this season.</p>
            ) : (
              <ul className="space-y-2">
                {otherMeetings.map((m) => (
                  <li key={m.id}>
                    <Link to={`/match/${m.id}`} className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-600 text-xs">
                      <span className="font-mono text-slate-400">{formatDay(m.utc_date)}</span>
                      <span className="font-semibold text-white">
                        {m.home_team.short_name} {scoreLabel(m)} {m.away_team.short_name}
                      </span>
                      <span className="font-mono text-slate-400">{statusLabel(m)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Panel icon={TrendingUp} title="Form – last 5">
            <div className="space-y-5">
              <TeamForm team={match.home_team} season={season} />
              <TeamForm team={match.away_team} season={season} />
            </div>
          </Panel>
          <Panel icon={ListOrdered} title="Table">
            <StandingsTable competition={match.competition_code} teamIds={[match.home_team_id, match.away_team_id]} />
            <Link to="/tables" className="block pt-3 text-xs font-mono text-emerald-400 hover:text-emerald-300">
              Full table →
            </Link>
          </Panel>
        </div>
      </div>
    </>
  );
}

function TeamHeader({ team }: { team: Team }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Crest team={team} size={72} />
      <span className="text-base sm:text-xl font-extrabold font-heading text-white">{team.short_name}</span>
    </div>
  );
}

function WhoWillWin({ match }: { match: Match }) {
  const { session } = useAuth();
  const { data: totals = [] } = usePredictionTotals();
  const { data: mine = [] } = useMyPredictions(session?.user.id);
  const predict = usePredict();
  const open = isOpenForPredictions(match);

  return (
    <Panel icon={Target} title={open ? 'Who will win?' : "Fans' predictions"}>
      {open && !session && (
        <p className="text-xs text-slate-400 mb-3">
          <Link to="/login" className="text-emerald-300 underline">Sign in</Link> to predict this match.
        </p>
      )}
      {predict.error && <p className="text-xs text-red-300 mb-3">{predict.error.message}</p>}
      <PredictionButtons
        match={match}
        totals={totals.find((t) => t.match_id === match.id)}
        myPick={mine.find((p) => p.match_id === match.id)?.pick}
        disabled={!open || !session || predict.isPending}
        onPick={(pick) => predict.mutate({ matchId: match.id, pick })}
      />
      {!open && <p className="text-[10px] font-mono text-slate-500">Predictions closed at kick-off.</p>}
    </Panel>
  );
}

function MatchEvents({ match }: { match: Match }) {
  const { data: events = [], isPending, error } = useMatchEvents(match.id);

  return (
    <Panel icon={Radio} title="Match events">
      <QueryState
        isPending={isPending}
        error={error}
        isEmpty={events.length === 0}
        empty="No events recorded. Events are recorded for matches played while the site is running."
      >
        <ol className="space-y-2">
          {events.map((event) => (
            <li
              key={event.id}
              className={`flex items-center justify-between gap-3 p-2.5 rounded-lg border text-xs ${
                event.type === 'GOAL' ? 'border-emerald-500/40 text-emerald-300' : 'border-slate-800 text-slate-200'
              }`}
            >
              <span className="font-semibold">{describeEvent(event, match)}</span>
              <span className="font-mono text-[10px] text-slate-500 shrink-0">{timeAgo(event.created_at)}</span>
            </li>
          ))}
        </ol>
      </QueryState>
    </Panel>
  );
}

function TeamForm({ team, season }: { team: Team; season: Match[] }) {
  const recent = recentMatches(season, team.id);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm font-bold text-white">
        <Crest team={team} size={18} /> {team.short_name}
      </div>
      {recent.length === 0 ? (
        <p className="text-xs text-slate-400 font-mono">No finished matches yet.</p>
      ) : (
        <ul className="space-y-1">
          {recent.map((m) => {
            const atHome = m.home_team_id === team.id;
            const opponent = atHome ? m.away_team : m.home_team;
            return (
              <li key={m.id}>
                <Link to={`/match/${m.id}`} className="flex items-center gap-2.5 py-1 text-xs hover:text-emerald-300">
                  <ResultChip result={resultFor(m, team.id)} />
                  <span className="w-4 font-mono text-slate-500">{atHome ? 'H' : 'A'}</span>
                  <Crest team={opponent} size={14} />
                  <span className="flex-1 truncate text-slate-200">{opponent.short_name}</span>
                  <span className="font-mono text-slate-300">{scoreLabel(m)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
