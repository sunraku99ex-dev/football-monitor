import type { ReactNode } from 'react';

export function PageHeader({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-4">
      <div>
        <div className="text-xs font-mono text-slate-400 font-bold">{kicker}</div>
        <h1 className="text-2xl sm:text-4xl font-extrabold font-heading text-white">{title}</h1>
      </div>
      {children}
    </div>
  );
}
