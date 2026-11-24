import type { Result } from '../../lib/tableMath';

const COLOR: Record<Result, string> = {
  W: 'bg-emerald-600 text-white',
  D: 'bg-slate-600 text-white',
  L: 'bg-red-600 text-white',
};

export function ResultChip({ result, title }: { result: Result; title?: string }) {
  return (
    <span title={title} className={`inline-flex w-5 h-5 items-center justify-center rounded text-[10px] font-bold ${COLOR[result]}`}>
      {result}
    </span>
  );
}
