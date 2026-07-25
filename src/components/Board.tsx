import { memo } from 'react';
import { CalendarDays } from 'lucide-react';
import type { Initiative, Status } from '@/lib/types';
import { CATEGORIES, STATUSES, STATUS_LIST } from '@/lib/types';
import { CategoryBadge, PriorityBadge } from '@/components/Badges';
import { formatJalaliMonthDay, isOverdue, toFa } from '@/lib/format';

interface BoardProps {
  initiatives: Initiative[];
  onEdit: (it: Initiative) => void;
  onMove: (it: Initiative, status: Status) => void;
}

const STATUS_MOVE: Record<Status, Status[]> = {
  exploring: ['planning', 'in_progress', 'on_hold'],
  planning: ['exploring', 'in_progress', 'on_hold'],
  in_progress: ['planning', 'on_hold', 'completed'],
  on_hold: ['planning', 'in_progress'],
  completed: ['in_progress'],
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] ?? '') + (parts[1][0] ?? '');
  return name.slice(0, 2);
}

function BoardBase({ initiatives, onEdit, onMove }: BoardProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
      {STATUS_LIST.map((statusKey) => {
        const meta = STATUSES[statusKey];
        const items = initiatives.filter((i) => i.status === statusKey);
        return (
          <div key={statusKey} className="flex max-h-[78vh] flex-col rounded-2xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                <h3 className="text-sm font-bold text-text">{meta.label}</h3>
                <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted">{toFa(items.length)}</span>
              </div>
            </div>
            <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
              {items.length === 0 && (
                <div className="rounded-xl border border-dashed border-border py-8 text-center text-xs text-muted">خالی</div>
              )}
              {items.map((it) => {
                const cat = CATEGORIES[it.category];
                const overdue = isOverdue(it.end_date, it.status);
                return (
                  <article key={it.id} onClick={() => onEdit(it)} className="group cursor-pointer rounded-xl border border-border bg-surface-2 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="flex items-start justify-between gap-2">
                      <CategoryBadge category={it.category} />
                      <PriorityBadge priority={it.priority} />
                    </div>
                    <h4 className="mt-2.5 text-sm font-bold leading-snug text-text">{it.title}</h4>
                    {it.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{it.description}</p>}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px] text-muted">
                        <span>پیشرفت</span>
                        <span className="font-semibold text-text-soft">{toFa(it.progress)}٪</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${it.progress}%`, background: cat.color }} />
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                      <div className="flex items-center gap-1.5 text-[11px] text-muted">
                        <CalendarDays className="h-3.5 w-3.5" />
                        <span className={overdue ? 'font-semibold text-red-500' : ''}>{formatJalaliMonthDay(it.end_date)}</span>
                        {overdue && <span className="rounded bg-red-500/15 px-1 text-[9px] font-bold text-red-500">تأخیر</span>}
                      </div>
                      <div className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ background: cat.color }} title={it.owner}>{initials(it.owner)}</div>
                    </div>
                    {it.tags && it.tags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {it.tags.slice(0, 3).map((t) => (<span key={t} className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-muted">#{t}</span>))}
                      </div>
                    )}
                    <div className="mt-2.5 flex flex-wrap gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      {STATUS_MOVE[it.status].map((s) => (
                        <button key={s} onClick={(e) => { e.stopPropagation(); onMove(it, s); }} className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[10px] text-muted transition-colors hover:bg-primary hover:text-primary-text">
                          ← {STATUSES[s].label}
                        </button>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export const Board = memo(BoardBase);
