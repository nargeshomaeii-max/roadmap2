import { useEffect } from 'react';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import type { Initiative } from '@/lib/types';

interface ConfirmDialogProps {
  initiative: Initiative | null;
  onConfirm: () => void;
  onCancel: () => void;
  deleting: boolean;
}

export function ConfirmDialog({ initiative, onConfirm, onCancel, deleting }: ConfirmDialogProps) {
  useEffect(() => {
    if (!initiative) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [initiative, onCancel]);

  if (!initiative) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} />
      <div className="animate-fade-up relative w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-500">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-text">حذف ابتکار</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              آیا از حذف «<span className="font-semibold text-text-soft">{initiative.title}</span>» مطمئن هستید؟ این عمل قابل بازگشت نیست.
            </p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button onClick={onCancel} disabled={deleting} className="rounded-xl border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text-soft transition-colors hover:bg-surface disabled:opacity-60">انصراف</button>
          <button onClick={onConfirm} disabled={deleting} className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-bold text-white shadow-lg transition-all hover:brightness-110 active:scale-95 disabled:opacity-60">
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            حذف
          </button>
        </div>
      </div>
    </div>
  );
}
