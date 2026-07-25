import { Plus } from 'lucide-react';
import { LayoutGrid, List, Table2 } from 'lucide-react';
import type { ViewMode } from '@/lib/types';

interface DashboardToolbarProps {
  view: ViewMode;
  onViewChange: (v: ViewMode) => void;
  onAdd: () => void;
}

const VIEWS: { id: ViewMode; icon: typeof LayoutGrid; label: string }[] = [
  { id: 'timeline', icon: LayoutGrid, label: 'خط زمانی' },
  { id: 'board', icon: Table2, label: 'تابلو' },
  { id: 'table', icon: List, label: 'جدول' },
];

export function DashboardToolbar({ view, onViewChange, onAdd }: DashboardToolbarProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex rounded-xl border border-border bg-surface-2 p-1">
        {VIEWS.map((v) => {
          const Icon = v.icon;
          return (
            <button
              key={v.id}
              onClick={() => onViewChange(v.id)}
              className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all ${
                view === v.id
                  ? 'bg-primary text-primary-text shadow-sm'
                  : 'text-muted hover:text-text'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{v.label}</span>
            </button>
          );
        })}
      </div>

      <button
        onClick={onAdd}
        className="group flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-text shadow-lg transition-all hover:brightness-110 active:scale-95"
      >
        <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
        ابتکار جدید
      </button>
    </div>
  );
}
