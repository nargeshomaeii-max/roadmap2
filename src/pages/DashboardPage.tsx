import { useMemo, useState } from 'react';
import { Loader2, RefreshCw, WifiOff } from 'lucide-react';
import { Stats } from '@/components/Stats';
import { Toolbar } from '@/components/Toolbar';
import { Timeline } from '@/components/Timeline';
import { Board } from '@/components/Board';
import { TableView } from '@/components/TableView';
import { Modal } from '@/components/Modal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DashboardToolbar } from '@/components/DashboardToolbar';
import { useInitiatives } from '@/hooks/useInitiatives';
import { useAudit } from '@/store/AppContext';
import { useToast } from '@/hooks/useToast';
import {
  STATUSES, type Category, type Initiative, type InitiativeInput,
  type Priority, type Status, type ViewMode,
} from '@/lib/types';

interface DashboardPageProps {
  year: number;
}

export function DashboardPage({ year }: DashboardPageProps) {
  const { initiatives, status, error, reload, create, update, remove } = useInitiatives();
  const { log } = useAudit();
  const { notify, toasts, dismiss } = useToast();

  const [view, setView] = useState<ViewMode>('timeline');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all');
  const [priority, setPriority] = useState<Priority | 'all'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Initiative | null>(null);
  const [deleting, setDeleting] = useState<Initiative | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const hasFilters = !!(query || category !== 'all' || statusFilter !== 'all' || priority !== 'all');

  // Year filter: items active within the selected year
  const yearFiltered = useMemo(() => {
    const yStart = new Date(year, 0, 1).getTime();
    const yEnd = new Date(year, 11, 31).getTime();
    return initiatives.filter((it) => {
      const s = new Date(it.start_date).getTime();
      const e = new Date(it.end_date).getTime();
      return s <= yEnd && e >= yStart;
    });
  }, [initiatives, year]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return yearFiltered.filter((it) => {
      if (category !== 'all' && it.category !== category) return false;
      if (statusFilter !== 'all' && it.status !== statusFilter) return false;
      if (priority !== 'all' && it.priority !== priority) return false;
      if (q) {
        const hay = `${it.title} ${it.description ?? ''} ${it.owner} ${(it.tags ?? []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [yearFiltered, query, category, statusFilter, priority]);

  const resetFilters = () => { setQuery(''); setCategory('all'); setStatusFilter('all'); setPriority('all'); };

  const openAdd = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (it: Initiative) => { setEditing(it); setModalOpen(true); };

  const handleSubmit = async (input: InitiativeInput) => {
    if (editing) {
      await update(editing.id, input);
      log('update', `ویرایش ابتکار «${input.title}»`);
      notify('ابتکار به‌روزرسانی شد');
    } else {
      await create(input);
      log('create', `افزودن ابتکار «${input.title}»`);
      notify('ابتکار جدید اضافه شد');
    }
  };

  const handleMove = async (it: Initiative, newStatus: Status) => {
    try {
      await update(it.id, { status: newStatus });
      log('move', `«${it.title}» به «${STATUSES[newStatus].label}» منتقل شد`);
      notify(`وضعیت به «${STATUSES[newStatus].label}» تغییر یافت`, 'info');
    } catch { notify('خطا در تغییر وضعیت', 'error'); }
  };

  const onCardClick = (kind: 'total' | 'active' | 'done' | 'overdue') => {
    if (kind === 'done') setStatusFilter('completed');
    else if (kind === 'active') setStatusFilter('in_progress');
    else if (kind === 'overdue') { setQuery(''); setCategory('all'); setPriority('all'); setStatusFilter('all'); }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await remove(deleting.id);
      log('delete', `حذف ابتکار «${deleting.title}»`);
      notify('ابتکار حذف شد', 'info');
      setDeleting(null);
    } catch { notify('خطا در حذف ابتکار', 'error'); }
    finally { setDeleteLoading(false); }
  };

  return (
    <div className="space-y-6">
      <Stats initiatives={yearFiltered} onCardClick={onCardClick} />

      <div className="flex flex-col gap-4">
        <DashboardToolbar view={view} onViewChange={setView} onAdd={openAdd} />
        <Toolbar
          query={query} onQuery={setQuery}
          category={category} onCategory={setCategory}
          status={statusFilter} onStatus={setStatusFilter}
          priority={priority} onPriority={setPriority}
          count={filtered.length} total={yearFiltered.length}
          onReset={resetFilters} hasFilters={hasFilters}
        />
      </div>

      {status === 'loading' && <LoadingState />}
      {status === 'error' && <ErrorState message={error} onRetry={reload} />}
      {status === 'ready' && (
        <div className="animate-fade-up">
          {filtered.length === 0 && hasFilters ? (
            <NoResults onReset={resetFilters} />
          ) : view === 'timeline' ? (
            <Timeline initiatives={filtered} onEdit={openEdit} />
          ) : view === 'board' ? (
            <Board initiatives={filtered} onEdit={openEdit} onMove={handleMove} />
          ) : (
            <TableView initiatives={filtered} onEdit={openEdit} onDelete={(it) => setDeleting(it)} />
          )}
        </div>
      )}

      <Modal open={modalOpen} initiative={editing} onClose={() => setModalOpen(false)} onSubmit={handleSubmit} />
      <ConfirmDialog initiative={deleting} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} deleting={deleteLoading} />
      <ToasterCompact toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface py-24">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="mt-3 text-sm text-muted">در حال بارگذاری نقشه راه…</p>
    </div>
  );
}
function ErrorState({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 py-20 text-center">
      <WifiOff className="h-10 w-10 text-red-500" />
      <p className="mt-3 text-sm font-medium text-text">بارگذاری داده‌ها ناموفق بود</p>
      <p className="mt-1 max-w-md text-xs text-muted">{message}</p>
      <button onClick={onRetry} className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-4 py-2 text-sm text-text transition-colors hover:bg-surface"><RefreshCw className="h-4 w-4" />تلاش مجدد</button>
    </div>
  );
}
function NoResults({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface py-20 text-center">
      <p className="text-sm font-medium text-text">نتیجه‌ای با این فیلترها یافت نشد</p>
      <p className="mt-1 text-xs text-muted">فیلترها را تغییر دهید یا پاک کنید.</p>
      <button onClick={onReset} className="mt-4 rounded-xl border border-border bg-surface-2 px-4 py-2 text-sm text-text transition-colors hover:bg-surface">پاک‌سازی فیلترها</button>
    </div>
  );
}

// Re-use Toaster shape
import { Toaster } from '@/components/Toaster';
function ToasterCompact(props: { toasts: import('@/hooks/useToast').Toast[]; onDismiss: (id: number) => void }) {
  return <Toaster {...props} />;
}
