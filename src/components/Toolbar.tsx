import { memo } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORIES, PRIORITIES, STATUSES,
  type Category, type Priority, type Status,
} from '@/lib/types';
import { toFa } from '@/lib/format';

interface ToolbarProps {
  query: string;
  onQuery: (q: string) => void;
  category: Category | 'all';
  onCategory: (c: Category | 'all') => void;
  status: Status | 'all';
  onStatus: (s: Status | 'all') => void;
  priority: Priority | 'all';
  onPriority: (p: Priority | 'all') => void;
  count: number;
  total: number;
  onReset: () => void;
  hasFilters: boolean;
}

function Select({
  value, onChange, children,
}: { value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 cursor-pointer appearance-none rounded-xl border border-border bg-surface-2 pl-8 pr-3 text-sm text-text transition-colors hover:border-primary/50 focus:border-primary focus:outline-none"
      >
        {children}
      </select>
      <svg className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" viewBox="0 0 20 20" fill="currentColor">
        <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
    </div>
  );
}

function ToolbarBase({
  query, onQuery, category, onCategory, status, onStatus, priority, onPriority,
  count, total, onReset, hasFilters,
}: ToolbarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="جستجوی عنوان، توضیحات، مسئول یا برچسب…"
            className="h-10 w-full rounded-xl border border-border bg-surface-2 pr-10 pl-4 text-sm text-text placeholder:text-muted transition-colors hover:border-primary/50 focus:border-primary focus:outline-none"
          />
        </div>
        <Select value={category} onChange={(v) => onCategory(v as Category | 'all')}>
          <option value="all">همه دسته‌ها</option>
          {Object.entries(CATEGORIES).map(([k, m]) => (<option key={k} value={k}>{m.label}</option>))}
        </Select>
        <Select value={status} onChange={(v) => onStatus(v as Status | 'all')}>
          <option value="all">همه وضعیت‌ها</option>
          {Object.entries(STATUSES).map(([k, m]) => (<option key={k} value={k}>{m.label}</option>))}
        </Select>
        <Select value={priority} onChange={(v) => onPriority(v as Priority | 'all')}>
          <option value="all">همه اولویت‌ها</option>
          {Object.entries(PRIORITIES).map(([k, m]) => (<option key={k} value={k}>{m.label}</option>))}
        </Select>
        {hasFilters && (
          <button onClick={onReset} className="flex h-9 items-center gap-1.5 rounded-xl border border-border bg-surface-2 px-3 text-sm text-muted transition-colors hover:text-text">
            <X className="h-3.5 w-3.5" />
            پاک‌سازی
          </button>
        )}
      </div>

      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {toFa(count)} از {toFa(total)} ابتکار
        </span>
      </div>
    </div>
  );
}

export const Toolbar = memo(ToolbarBase);
