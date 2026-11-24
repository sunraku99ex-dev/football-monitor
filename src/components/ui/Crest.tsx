import type { Team } from '../../lib/types';

export function Crest({ team, size = 20 }: { team: Pick<Team, 'crest' | 'tla' | 'short_name'>; size?: number }) {
  if (!team.crest) {
    return (
      <span
        className="inline-flex items-center justify-center rounded-full bg-slate-800 text-[8px] font-bold text-slate-300 shrink-0"
        style={{ width: size, height: size }}
      >
        {team.tla}
      </span>
    );
  }
  return (
    <img
      src={team.crest}
      alt={team.short_name}
      width={size}
      height={size}
      loading="lazy"
      className="object-contain shrink-0"
      style={{ width: size, height: size }}
    />
  );
}
