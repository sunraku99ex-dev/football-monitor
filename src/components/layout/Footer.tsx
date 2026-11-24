import { Link } from 'react-router';

export function Footer() {
  return (
    <footer className="w-full bg-slate-950 border-t border-slate-900 py-10 px-4 lg:px-8 text-slate-400 text-sm mt-16">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">⚽</span>
            <span className="font-extrabold text-lg tracking-wider text-white font-heading">
              FOOTBALL<span className="text-emerald-400">MONITOR</span>
            </span>
          </div>
          <p className="text-xs leading-relaxed">
            Live scores, fixtures, tables and a fan community for the Premier League and La Liga.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3 font-heading">Pages</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/live" className="hover:text-emerald-400">War Room</Link></li>
            <li><Link to="/fixtures" className="hover:text-emerald-400">Fixtures & results</Link></li>
            <li><Link to="/tables" className="hover:text-emerald-400">League tables & top scorers</Link></li>
            <li><Link to="/stadiums" className="hover:text-emerald-400">Stadium map</Link></li>
            <li><Link to="/fan-zone" className="hover:text-emerald-400">Fan Zone</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3 font-heading">Data</h4>
          <ul className="space-y-2 text-xs">
            <li>
              Football data provided by{' '}
              <a href="https://www.football-data.org" target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline">
                football-data.org
              </a>
            </li>
            <li>News headlines from BBC Sport, Sky Sports and ESPN (linked to the source).</li>
            <li>Scores refresh every 2 minutes.</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-slate-900 mt-8 pt-6 text-xs text-slate-500">
        © {new Date().getFullYear()} Football Monitor. A portfolio project.
      </div>
    </footer>
  );
}
