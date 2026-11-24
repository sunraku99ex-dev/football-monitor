import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router';
import { Navbar } from './components/layout/Navbar';
import { Ticker } from './components/layout/Ticker';
import { Footer } from './components/layout/Footer';
import { GoalToast } from './components/GoalToast';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useRealtimeSync } from './lib/realtime';
import { audioService } from './services/audioService';
import type { MatchEvent } from './lib/types';

// Pages other than Home are loaded on demand to keep the first download small (the map library is large).
const LivePage = lazy(() => import('./pages/LivePage').then((m) => ({ default: m.LivePage })));
const FixturesPage = lazy(() => import('./pages/FixturesPage').then((m) => ({ default: m.FixturesPage })));
const TablesPage = lazy(() => import('./pages/TablesPage').then((m) => ({ default: m.TablesPage })));
const StadiumsPage = lazy(() => import('./pages/StadiumsPage').then((m) => ({ default: m.StadiumsPage })));
const FanZonePage = lazy(() => import('./pages/FanZonePage').then((m) => ({ default: m.FanZonePage })));
const MatchPage = lazy(() => import('./pages/MatchPage').then((m) => ({ default: m.MatchPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));

export function App() {
  const [goal, setGoal] = useState<MatchEvent | null>(null);

  const onEvent = useCallback((event: MatchEvent) => {
    if (event.type === 'GOAL') {
      audioService.playGoalHorn();
      setGoal(event);
    } else {
      audioService.playRefWhistle();
    }
  }, []);
  useRealtimeSync(onEvent);

  useEffect(() => {
    if (!goal) return;
    const timer = setTimeout(() => setGoal(null), 8000);
    return () => clearTimeout(timer);
  }, [goal]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      <Navbar />
      <Ticker />
      <main className="flex-1">
        <Suspense fallback={<p className="py-24 text-center text-xs font-mono text-slate-400 animate-pulse">Loading…</p>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/live" element={<LivePage />} />
            <Route path="/fixtures" element={<FixturesPage />} />
            <Route path="/tables" element={<TablesPage />} />
            <Route path="/stadiums" element={<StadiumsPage />} />
            <Route path="/fan-zone" element={<FanZonePage />} />
            <Route path="/match/:id" element={<MatchPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      {goal && <GoalToast event={goal} onClose={() => setGoal(null)} />}
      <Footer />
    </div>
  );
}
