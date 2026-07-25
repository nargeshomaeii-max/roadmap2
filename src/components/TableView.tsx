import { memo, useState } from 'react';
import {
  ArrowDownUp, ChevronDown, ChevronUp, Inbox, Pencil, Trash2,
} from 'lucide-react';
import type { Initiative } from '@/lib/types';
import { CATEGORIES } from '@/lib/types';
import { CategoryBadge, PriorityBadge, StatusBadge } from '@/components/Badges';
import { formatJalaliMonthDay, isOverdue, toFa } from '@/lib/format';

interface TableProps {
  initiatives: Initiative[];
  onEdit: (it: Initiative) => void;
  onDelete: (it: Initiative) => void;
}

type SortKey = 'title' | 'owner' | 'start_date' | 'end_date' | 'progress' | 'priority';
type SortDir = 'asc' | 'desc';
const PRIORITY_RANK: Record<string, number> = { low: 0, medium: 1, high: 2, critical: 3 };

function TableBase({ initiatives, onEdit, onDelete }: TableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('start_date');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const sorted = [...initiatives].sort((a, b) => {
    let cmp = 0;
    switch (sortKey) {
      case 'title': cmp = a.title.localeCompare(b.title, 'fa'); break;
      case 'owner': cmp = a.owner.localeCompare(b.owner, 'fa'); break;
      case 'start_date': cmp = +new Date(a.start_date) - +new Date(b.start_date); break;
      case 'end_date': cmp = +new Date(a.end_date) - +new Date(b.end_date); break;
      case 'progress': cmp = a.progress - b.progress; break;
      case 'priority': cmp = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]; break;
    }
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const toggle = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  if (initiatives.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface py-20 text-center">
        <Inbox className="h-12 w-12 text-muted" />
        <p className="mt-4 text-sm font-medium text-text">موردی برای نمایش نیست</p>
      </div>
    );
  }

  const SortIcon = ({ active }: { active: boolean }) =>
    active ? (sortDir === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />) : <ArrowDownUp className="h-3 w-3 opacity-40" />;

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
      <table className="w-full min-w-[920px] border-collapse text-right">
        <thead>
          <tr className="border-b border-border bg-surface-2 text-xs font-semibold text-muted">
            <th className="px-4 py-3"><button onClick={() => toggle('title')} className="flex items-center gap-1.5 hover:text-text">عنوان <SortIcon active={sortKey === 'title'} /></button></th>
            <th className="px-4 py-3">دسته</th>
            <th className="px-4 py-3">وضعیت</th>
            <th className="px-4 py-3"><button onClick={() => toggle('priority')} className="flex items-center gap-1.5 hover:text-text">اولویت <SortIcon active={sortKey === 'priority'} /></button></th>
            <th className="px-4 py-3"><button onClick={() => toggle('owner')} className="flex items-center gap-1.5 hover:text-text">مسئول <SortIcon active={sortKey === 'owner'} /></button></th>
            <th className="px-4 py-3"><button onClick={() => toggle('start_date')} className="flex items-center gap-1.5 hover:text-text">شروع <SortIcon active={sortKey === 'start_date'} /></button></th>
            <th className="px-4 py-3"><button onClick={() => toggle('end_date')} className="flex items-center gap-1.5 hover:text-text">پایان <SortIcon active={sortKey === 'end_date'} /></button></th>
            <th className="px-4 py-3"><button onClick={() => toggle('progress')} className="flex items-center gap-1.5 hover:text-text">پیشرفت <SortIcon active={sortKey === 'progress'} /></button></th>
            <th className="px-3 py-3 text-center">عملیات</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((it) => {
            const cat = CATEGORIES[it.category];
            const overdue = isOverdue(it.end_date, it.status);
            return (
              <tr key={it.id} className="group border-b border-border/40 text-sm transition-colors hover:bg-surface-2/50">
                <td className="max-w-[280px] px-4 py-3">
                  <p className="truncate font-semibold text-text" title={it.title}>{it.title}</p>
                  {it.description && <p className="truncate text-xs text-muted" title={it.description}>{it.description}</p>}
                </td>
                <td className="px-4 py-3"><CategoryBadge category={it.category} /></td>
                <td className="px-4 py-3"><StatusBadge status={it.status} /></td>
                <td className="px-4 py-3"><PriorityBadge priority={it.priority} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ background: cat.color }}>{it.owner.trim().slice(0, 2)}</span>
                    <span className="text-text-soft">{it.owner}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted">{formatJalaliMonthDay(it.start_date)}</td>
                <td className={`px-4 py-3 ${overdue ? 'font-semibold text-red-500' : 'text-muted'}`}>
                  {formatJalaliMonthDay(it.end_date)}
                  {overdue && <span className="mr-1 text-[10px]">تأخیر</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full" style={{ width: `${it.progress}%`, background: cat.color }} /></div>
                    <span className="text-xs font-semibold text-text-soft">{toFa(it.progress)}٪</span>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center justify-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button onClick={() => onEdit(it)} title="ویرایش" className="flex h-7 w-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-primary/10 hover:text-primary"><Pencil className="h-3.5 w-3.5" /></button>
                    <button onClick={() => onDelete(it)} title="حذف" className="flex h-7 w-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-red-500/15 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export const TableView = memo(TableBase);
