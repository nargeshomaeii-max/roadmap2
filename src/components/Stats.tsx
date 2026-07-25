import { memo } from 'react';
import { AlertTriangle, CheckCircle2, Layers3, TrendingUp } from 'lucide-react';
import type { Initiative } from '@/lib/types';
import { toFa } from '@/lib/format';

interface StatsProps {
  initiatives: Initiative[];
  onCardClick?: (kind: 'total' | 'active' | 'done' | 'overdue') => void;
}

interface Stat {
  kind: 'total' | 'active' | 'done' | 'overdue';
  label: string;
  value: string;
  hint: string;
  icon: typeof Layers3;
  accent: string;
  bg: string;
  clickable?: boolean;
}

function computeStats(initiatives: Initiative[]): Stat[] {
  const total = initiatives.length;
  const active = initiatives.filter((i) => i.status === 'in_progress').length;
  const done = initiatives.filter((i) => i.status === 'completed').length;
  const avg =
    total === 0 ? 0 : Math.round(initiatives.reduce((s, i) => s + i.progress, 0) / total);
  const overdue = initiatives.filter(
    (i) => i.status !== 'completed' && new Date(i.end_date).getTime() < Date.now(),
  ).length;

  return [
    { kind: 'total', label: 'کل ابتکارات', value: toFa(total), hint: `${toFa(active)} مورد در حال اجرا`, icon: Layers3, accent: 'text-primary', bg: 'bg-primary/10', clickable: true },
    { kind: 'active', label: 'میانگین پیشرفت', value: `${toFa(avg)}٪`, hint: 'پیشرفت میانگین سازمان', icon: TrendingUp, accent: 'text-cyan-600 dark:text-cyan-300', bg: 'bg-cyan-500/10' },
    { kind: 'done', label: 'تکمیل‌شده', value: toFa(done), hint: `${toFa(Math.round((done / Math.max(total, 1)) * 100))}٪ از کل`, icon: CheckCircle2, accent: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-500/10', clickable: true },
    { kind: 'overdue', label: 'تأخیری', value: toFa(overdue), hint: overdue > 0 ? 'نیازمند توجه' : 'بدون تأخیر', icon: AlertTriangle, accent: overdue > 0 ? 'text-red-600 dark:text-red-300' : 'text-muted', bg: overdue > 0 ? 'bg-red-500/10' : 'bg-slate-500/10', clickable: true },
  ];
}

function StatsBase({ initiatives, onCardClick }: StatsProps) {
  const stats = computeStats(initiatives);
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {stats.map((s, i) => {
        const Icon = s.icon;
        return (
          <button
            key={s.label}
            onClick={() => s.clickable && onCardClick?.(s.kind)}
            className={`animate-fade-up group relative overflow-hidden rounded-2xl border border-border bg-surface p-4 text-right shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:shadow-lg sm:p-5 ${
              s.clickable ? 'cursor-pointer' : 'cursor-default'
            }`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-muted">{s.label}</p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-text">{s.value}</p>
                <p className="mt-1 text-[11px] text-muted">{s.hint}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.bg} ${s.accent}`}>
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export const Stats = memo(StatsBase);
