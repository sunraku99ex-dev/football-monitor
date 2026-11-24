import { Zap } from 'lucide-react';
import { useNews } from '../../lib/queries';

export function Ticker() {
  const { data: news = [] } = useNews();
  if (news.length === 0) return null;

  // The list is rendered twice so the CSS marquee can loop without a gap.
  const loop = [...news, ...news];

  return (
    <div className="w-full bg-[#0a101c] border-b border-slate-800 py-2.5 overflow-hidden flex items-center">
      <div className="px-3 py-1 bg-slate-800 text-white font-bold text-[11px] font-heading flex items-center gap-1.5 shrink-0 z-10 ml-2 rounded-md">
        <Zap className="w-3.5 h-3.5 text-emerald-400" />
        <span>LATEST NEWS</span>
      </div>
      <div className="overflow-hidden w-full">
        <div className="ticker-scroll" style={{ animationDuration: `${news.length * 6}s` }}>
          {loop.map((item, i) => (
            <a
              key={`${item.link}-${i}`}
              href={item.link}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-300 font-medium whitespace-nowrap hover:text-emerald-400 transition-colors px-4 border-r border-slate-800"
            >
              <span className="text-slate-500 font-mono">[{item.source}]</span> {item.title}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
