import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface PanelProps {
  icon: LucideIcon;
  iconClass?: string;
  title: string;
  right?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Panel({ icon: Icon, iconClass = 'text-emerald-400', title, right, className = '', children }: PanelProps) {
  return (
    <section className={`card p-4 sm:p-5 flex flex-col ${className}`}>
      <header className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-700/80">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${iconClass}`} />
          <h2 className="text-sm font-extrabold font-heading text-white tracking-wider uppercase">{title}</h2>
        </div>
        {right}
      </header>
      {children}
    </section>
  );
}

/** Shows a loading, error or empty message, or the children when there is data. */
export function QueryState({
  isPending,
  error,
  isEmpty,
  empty,
  children,
}: {
  isPending: boolean;
  error: Error | null;
  isEmpty: boolean;
  empty: string;
  children: ReactNode;
}) {
  if (isPending) return <p className="text-xs text-slate-400 font-mono animate-pulse py-6 text-center">Loading…</p>;
  if (error) return <p className="text-xs text-red-300 font-mono py-6 text-center">Could not load data: {error.message}</p>;
  if (isEmpty) return <p className="text-xs text-slate-400 font-mono py-6 text-center">{empty}</p>;
  return <>{children}</>;
}

export function Tabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex items-center gap-1 text-[11px]">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-2.5 py-1 rounded-md font-mono transition-colors ${
            value === o.value
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-white border border-transparent'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
