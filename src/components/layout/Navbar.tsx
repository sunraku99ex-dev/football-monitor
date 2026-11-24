import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Calendar, Home, LogIn, LogOut, MapPin, MessageSquare, Radio, Trophy, Volume2, VolumeX } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { audioService } from '../../services/audioService';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth-context';
import { useWindowMatches } from '../../lib/queries';
import { isLive } from '../../lib/format';

const NAV: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/live', label: 'War Room', icon: Radio },
  { to: '/fixtures', label: 'Fixtures', icon: Calendar },
  { to: '/tables', label: 'Tables', icon: Trophy },
  { to: '/stadiums', label: 'Stadiums', icon: MapPin },
  { to: '/fan-zone', label: 'Fan Zone', icon: MessageSquare },
];

export function Navbar() {
  const { profile } = useAuth();
  const { data: matches = [] } = useWindowMatches();
  const liveCount = matches.filter((m) => isLive(m.status)).length;
  const [muted, setMuted] = useState(audioService.getMuted());

  const toggleSound = () => {
    audioService.setMuted(!muted);
    setMuted(!muted);
    audioService.playClick();
  };

  return (
    <header className="sticky top-0 z-[1100] w-full bg-[#070a12] border-b border-slate-800 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center">
            <span className="text-xl">⚽</span>
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-wider text-white font-heading">
              FOOTBALL<span className="text-emerald-400">MONITOR</span>
            </span>
            <p className="text-[11px] text-slate-400 font-mono hidden sm:block">PREMIER LEAGUE · LA LIGA</p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 bg-slate-900 p-1.5 rounded-xl border border-slate-800 overflow-x-auto max-w-full">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => audioService.playClick()}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                  isActive
                    ? 'bg-slate-800 text-white border-slate-700'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border-transparent'
                }`
              }
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
              {to === '/live' && liveCount > 0 && (
                <span className="px-1.5 text-[9px] bg-emerald-500 text-slate-950 rounded font-extrabold">{liveCount} LIVE</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleSound}
            title={muted ? 'Turn goal sounds on' : 'Turn goal sounds off'}
            className={`p-2 rounded-lg border transition-all flex items-center gap-1.5 text-xs font-semibold ${
              muted ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-slate-900 border-slate-700 text-white'
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{muted ? 'SOUND OFF' : 'SOUND ON'}</span>
          </button>

          {profile ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono text-slate-300 hidden sm:inline">@{profile.username}</span>
              <button
                onClick={() => supabase.auth.signOut()}
                title="Sign out"
                className="p-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5"
            >
              <LogIn className="w-4 h-4" /> Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
