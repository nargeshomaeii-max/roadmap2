import { useMemo, useState } from 'react';
import {
  Activity, FilePlus2, History, Search, Settings, Trash2, UserPlus2,
} from 'lucide-react';
import { useAudit } from '@/store/AppContext';
import { formatJalali, toFa } from '@/lib/format';
import type { AuditAction } from '@/lib/types';

const ACTION_META: Record<AuditAction, { icon: typeof Activity; color: string; label: string }> = {
  create:   { icon: FilePlus2, color: 'text-emerald-600 dark:text-emerald-300 bg-emerald-500/10', label: 'افزودن' },
  update:   { icon: Activity, color: 'text-blue-600 dark:text-blue-300 bg-blue-500/10', label: 'ویرایش' },
  delete:   { icon: Trash2, color: 'text-red-600 dark:text-red-300 bg-red-500/10', label: 'حذف' },
  move:     { icon: Activity, color: 'text-cyan-600 dark:text-cyan-300 bg-cyan-500/10', label: 'جابه‌جایی' },
  snapshot: { icon: History, color: 'text-violet-600 dark:text-violet-300 bg-violet-500/10', label: 'نسخه' },
  login:    { icon: UserPlus2, color: 'text-sky-600 dark:text-sky-300 bg-sky-500/10', label: 'ورود' },
  logout:   { icon: UserPlus2, color: 'text-slate-600 dark:text-slate-300 bg-slate-500/10', label: 'خروج' },
  settings: { icon: Settings, color: 'text-amber-600 dark:text-amber-300 bg-amber-500/10', label: 'تنظیمات' },
};

export function HistoryPage() {
  const { entries, clear } = useAudit();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => `${e.user} ${e.description} ${e.action}`.toLowerCase().includes(q));
  }, [entries, query]);

  const activeUsers = new Set(entries.map((e) => e.user)).size;
  const lastChange = entries[0];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="کل فعالیت‌ها" value={toFa(entries.length)} icon={Activity} accent="text-primary bg-primary/10" />
        <StatCard label="کاربران فعال" value={toFa(activeUsers)} icon={UserPlus2} accent="text-emerald-600 dark:text-emerald-300 bg-emerald-500/10" />
        <StatCard label="آخرین تغییر" value={lastChange ? formatJalali(lastChange.timestamp) : '—'} icon={History} accent="text-violet-600 dark:text-violet-300 bg-violet-500/10" small />
      </div>

      <div className="rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-3 border-b border-border p-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجو در تاریخچه…" className="h-10 w-full rounded-xl border border-border bg-surface-2 pr-10 pl-4 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none" />
          </div>
          {entries.length > 0 && (
            <button onClick={clear} className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-300 hover:bg-red-500/20">پاک‌سازی</button>
          )}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted">هیچ رکوردی یافت نشد</div>
          ) : (
            <ul className="space-y-2">
              {filtered.map((e) => {
                const meta = ACTION_META[e.action];
                const Icon = meta.icon;
                return (
                  <li key={e.id} className="flex items-start gap-3 rounded-xl border border-border/60 bg-surface-2 p-3 transition-colors hover:border-border">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-text">{e.description}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{e.user} · {formatJalali(e.timestamp)}</p>
                    </div>
                    <span className={`shrink-0 rounded-full ${meta.color} px-2 py-0.5 text-[10px] font-semibold`}>{meta.label}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, accent, small }: { label: string; value: string; icon: typeof Activity; accent: string; small?: boolean }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-soft)]">
      <div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-lg ${accent}`}><Icon className="h-4 w-4" /></div>
      <p className={`${small ? 'text-sm' : 'text-2xl'} font-extrabold text-text`}>{value}</p>
      <p className="mt-0.5 text-xs text-muted">{label}</p>
    </div>
  );
}
