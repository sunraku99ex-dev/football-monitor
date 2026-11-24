import { Link } from 'react-router';
import { Calendar, ChevronRight, Flame, MapPin, MessageSquare, Radio, Target, Trophy, Users } from 'lucide-react';
import { useFanCount, useWindowMatches } from '../lib/queries';
import { COMPETITIONS, dayKey, formatDay, isLive, isUpcoming, scoreLabel, statusLabel } from '../lib/format';
import type { Match } from '../lib/types';
import { Crest } from '../components/ui/Crest';

const FEATURES = [
  { to: '/live', icon: Radio, title: 'War Room', text: 'Live scores on a stadium map, with a feed of goals, kick-offs and results.' },
  { to: '/fixtures', icon: Calendar, title: 'Fixtures & results', text: 'Every match of the season, grouped by matchday.' },
  { to: '/tables', icon: Trophy, title: 'Tables & top scorers', text: 'Current league tables, form and the golden boot race.' },
  { to: '/stadiums', icon: MapPin, title: 'Stadium map', text: 'All Premier League and La Liga grounds on one map.' },
  { to: '/fan-zone', icon: MessageSquare, title: 'Fan chat', text: 'Talk football in real time with other fans.' },
  { to: '/fan-zone', icon: Target, title: 'Predictions', text: 'Predict results, earn points and climb the leaderboard.' },
];

function pickFeatured(matches: Match[]): Match | undefined {
  return matches.find((m) => isLive(m.status)) ?? matches.find((m) => isUpcoming(m.status));
}

export function HomePage() {
  const { data: matches = [] } = useWindowMatches();
  const { data: fanCount } = useFanCount();
  const featured = pickFeatured(matches);
  const today = dayKey(new Date().toISOString());
  const todays = matches.filter((m) => dayKey(m.utc_date) === today);

  const stats = [
    { label: 'LIVE NOW', value: matches.filter((m) => isLive(m.status)).length, icon: Radio, color: 'text-white' },
    { label: 'GOALS TODAY', value: todays.reduce((sum, m) => sum + (m.home_score ?? 0) + (m.away_score ?? 0), 0), icon: Flame, color: 'text-white' },
    { label: 'NEXT 2 WEEKS', value: matches.filter((m) => isUpcoming(m.status)).length, icon: Calendar, color: 'text-white' },
    { label: 'REGISTERED FANS', value: fanCount ?? '–', icon: Users, color: 'text-white' },
  ];

  return (
    <div className="space-y-10">
      <section className="relative w-full py-16 lg:py-20 px-4 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="text-xs font-mono font-bold text-slate-400">PREMIER LEAGUE · LA LIGA</div>
            <h1 className="text-4xl sm:text-6xl font-black font-heading text-white tracking-tight leading-[1.1]">
              EVERY MATCH. <br />
              <span className="text-emerald-400">ONE WAR ROOM.</span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              Follow live scores on a stadium map, check the tables, chat with other fans and predict the next results.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                to="/live"
                className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-sm font-heading flex items-center justify-center gap-2 group"
              >
                <Radio className="w-4 h-4" /> OPEN THE WAR ROOM
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/fan-zone"
                className="w-full sm:w-auto px-6 py-4 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold rounded-xl text-sm font-heading flex items-center justify-center gap-2"
              >
                <Target className="w-4 h-4 text-emerald-400" /> MAKE A PREDICTION
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            {featured ? (
              <Link to={`/match/${featured.id}`} className="card card-interactive block p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs font-mono font-bold">
                  <span className={`flex items-center gap-2 ${isLive(featured.status) ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {isLive(featured.status) && <span className="live-pulse"></span>}
                    {isLive(featured.status) ? 'LIVE NOW' : 'NEXT UP'} · {COMPETITIONS[featured.competition_code].name}
                  </span>
                  <span className="text-slate-300">
                    {isLive(featured.status) ? statusLabel(featured) : `${formatDay(featured.utc_date)} · ${statusLabel(featured)}`}
                  </span>
                </div>
                <div className="p-4 text-center space-y-3">
                  {featured.home_team.venue && <div className="text-xs text-slate-400 font-mono">{featured.home_team.venue}</div>}
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-base font-extrabold text-white">
                    <div className="flex flex-col items-center gap-2">
                      <Crest team={featured.home_team} size={56} />
                      {featured.home_team.short_name}
                    </div>
                    <div className="px-3 py-1 text-2xl font-mono font-black text-white">{scoreLabel(featured)}</div>
                    <div className="flex flex-col items-center gap-2">
                      <Crest team={featured.away_team} size={56} />
                      {featured.away_team.short_name}
                    </div>
                  </div>
                </div>
                <div className="text-xs font-mono text-emerald-400 text-right">Match details →</div>
              </Link>
            ) : (
              <div className="card p-6 text-center text-sm text-slate-400">No matches in the next 2 weeks.</div>
            )}
          </div>
        </div>
      </section>

      <section className="w-full bg-[#0a101c] border-y border-slate-800 py-6 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 font-mono">
                <Icon className={`w-3.5 h-3.5 ${color}`} /> {label}
              </div>
              <div className={`text-2xl font-black font-heading ${color}`}>{value}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {FEATURES.map(({ to, icon: Icon, title, text }) => (
          <Link key={title} to={to} className="card card-interactive p-5 space-y-2">
            <Icon className="w-6 h-6 text-emerald-400" />
            <h3 className="text-lg font-extrabold font-heading text-white">{title}</h3>
            <p className="text-sm text-slate-400">{text}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
