import { memo, useMemo } from 'react';
import { CalendarClock } from 'lucide-react';
import type { Initiative } from '@/lib/types';
import { CATEGORIES, STATUSES } from '@/lib/types';
import {
  formatJalali, formatJalaliMonthDay, isOverdue, toFa,
} from '@/lib/format';

interface TimelineProps {
  initiatives: Initiative[];
  onEdit: (it: Initiative) => void;
}

const MONTHS_FA = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

const ROW_H = 64;
const LABEL_W = 240;
const MONTH_W = 96;

function buildMonths(min: Date, max: Date): { year: number; month: number; label: string }[] {
  const months: { year: number; month: number; label: string }[] = [];
  const cursor = new Date(min.getFullYear(), min.getMonth(), 1);
  const end = new Date(max.getFullYear(), max.getMonth(), 1);
  while (cursor <= end) {
    months.push({ year: cursor.getFullYear(), month: cursor.getMonth(), label: MONTHS_FA[cursor.getMonth()] });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return months;
}

function daySpan(start: string, end: string): number {
  return Math.max(1, Math.round((+new Date(end) - +new Date(start)) / 86_400_000));
}
function offsetDays(from: Date, to: string): number {
  return Math.round((+new Date(to) - +from) / 86_400_000);
}

function TimelineBase({ initiatives, onEdit }: TimelineProps) {
  const { months, gridStart, totalDays, trackWidth } = useMemo(() => {
    if (initiatives.length === 0) return { months: [], gridStart: new Date(), totalDays: 30, trackWidth: 720 };
    const starts = initiatives.map((i) => new Date(i.start_date));
    const ends = initiatives.map((i) => new Date(i.end_date));
    const min = new Date(Math.min(...starts.map((d) => d.getTime())));
    const max = new Date(Math.max(...ends.map((d) => d.getTime())));
    const gridStart = new Date(min.getFullYear(), min.getMonth(), 1);
    const gridEnd = new Date(max.getFullYear(), max.getMonth() + 1, 0);
    const totalDays = Math.max(1, Math.round((+gridEnd - +gridStart) / 86_400_000));
    return { months: buildMonths(gridStart, max), gridStart, totalDays, trackWidth: Math.max(buildMonths(gridStart, max).length * MONTH_W, 720) };
  }, [initiatives]);

  const nowPct = useMemo(
    () => Math.min(100, Math.max(0, (offsetDays(gridStart, new Date().toISOString()) / totalDays) * 100)),
    [gridStart, totalDays],
  );

  if (initiatives.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface py-20 text-center">
        <CalendarClock className="h-12 w-12 text-muted" />
        <p className="mt-4 text-sm font-medium text-text">هیچ ابتکاری برای نمایش وجود ندارد</p>
        <p className="mt-1 text-xs text-muted">با فیلترهای دیگر امتحان کنید یا ابتکار جدیدی اضافه کنید.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
      <div className="min-w-fit" style={{ width: LABEL_W + trackWidth }}>
        {/* Header */}
        <div className="flex border-b border-border bg-surface-2">
          <div className="sticky right-0 z-10 shrink-0 border-l border-border bg-surface px-4 py-3 text-xs font-semibold text-muted" style={{ width: LABEL_W }}>
            ابتکار
          </div>
          <div className="relative flex" style={{ width: trackWidth }}>
            {months.map((m) => (
              <div key={`${m.year}-${m.month}`} className="border-l border-border px-2 py-2 text-center" style={{ width: MONTH_W }}>
                <div className="text-[11px] font-semibold text-text-soft">{m.label}</div>
                <div className="text-[10px] text-muted">{toFa(m.year)}</div>
              </div>
            ))}
            <div className="absolute top-0 bottom-0 z-10 w-px bg-primary/70" style={{ right: `${nowPct}%` }}>
              <div className="absolute -top-0.5 right-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-primary shadow" />
            </div>
          </div>
        </div>

        {/* Rows */}
        <div className="relative">
          <div className="pointer-events-none absolute top-0 bottom-0" style={{ right: LABEL_W, left: 0 }}>
            {months.map((m, i) => (
              <div key={`g-${m.year}-${m.month}`} className="absolute top-0 bottom-0 border-l border-border/40" style={{ right: i * MONTH_W, width: MONTH_W }} />
            ))}
            <div className="absolute top-0 bottom-0 z-10 w-px bg-primary/40" style={{ right: `${nowPct}%` }} />
          </div>

          {initiatives.map((it, idx) => {
            const cat = CATEGORIES[it.category];
            const startOff = offsetDays(gridStart, it.start_date);
            const span = daySpan(it.start_date, it.end_date);
            const leftPct = (startOff / totalDays) * 100;
            const widthPct = (span / totalDays) * 100;
            const overdue = isOverdue(it.end_date, it.status);
            return (
              <div key={it.id} className="group flex border-b border-border/40 transition-colors hover:bg-surface-2/50" style={{ height: ROW_H }}>
                <div className="sticky right-0 z-10 flex shrink-0 items-center gap-2.5 border-l border-border bg-surface px-4 py-3" style={{ width: LABEL_W }}>
                  <span className={`h-2 w-2 shrink-0 rounded-full ${cat.dot}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text" title={it.title}>{it.title}</p>
                    <p className="truncate text-[11px] text-muted">{it.owner} · {formatJalaliMonthDay(it.start_date)}</p>
                  </div>
                </div>
                <div className="relative flex items-center px-1" style={{ width: trackWidth }}>
                  <button
                    onClick={() => onEdit(it)}
                    className="animate-bar absolute z-[5] flex h-12 cursor-pointer items-center overflow-hidden rounded-lg border shadow-lg transition-all duration-200 hover:z-20 hover:scale-[1.02]"
                    style={{
                      right: `${leftPct}%`,
                      width: `${Math.max(widthPct, 3)}%`,
                      transformOrigin: 'right',
                      animationDelay: `${idx * 40}ms`,
                      background: `linear-gradient(90deg, ${cat.color}26, ${cat.color}14)`,
                      borderColor: `${cat.color}55`,
                    }}
                    title={`${it.title} — ${formatJalali(it.start_date)} تا ${formatJalali(it.end_date)}`}
                  >
                    <div className="absolute inset-y-0 right-0 transition-[width] duration-500" style={{ width: `${it.progress}%`, background: `linear-gradient(90deg, ${cat.color}99, ${cat.color}cc)` }} />
                    <div className="relative flex w-full items-center justify-between gap-2 px-2.5">
                      <span className="truncate text-[11px] font-bold text-white drop-shadow">{it.progress > 25 ? it.title : ''}</span>
                      <span className="flex shrink-0 items-center gap-1 rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-bold text-white">{toFa(it.progress)}٪</span>
                    </div>
                    {overdue && <span className="absolute -left-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] text-white shadow">!</span>}
                    <span className="absolute inset-y-0 left-0 w-1" style={{ background: STATUSES[it.status].dot }} />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="pointer-events-none absolute z-20 flex items-center gap-1 rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-text" style={{ right: `calc(${LABEL_W}px + ${nowPct}% - 18px)`, top: -2 }}>
            امروز
          </div>
        </div>
      </div>
    </div>
  );
}

export const Timeline = memo(TimelineBase);
