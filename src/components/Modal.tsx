import { useEffect, useState } from 'react';
import { Loader2, Save, Tag, X } from 'lucide-react';
import {
  CATEGORIES, PRIORITIES, STATUSES,
  type Category, type Initiative, type InitiativeInput, type Priority, type Status,
} from '@/lib/types';
import { toFa } from '@/lib/format';

interface ModalProps {
  open: boolean;
  initiative: Initiative | null;
  onClose: () => void;
  onSubmit: (input: InitiativeInput) => Promise<void>;
}

interface FormState {
  title: string; description: string; category: Category; status: Status;
  priority: Priority; owner: string; start_date: string; end_date: string;
  progress: number; tagsInput: string;
}

const EMPTY: FormState = {
  title: '', description: '', category: 'platform', status: 'exploring',
  priority: 'medium', owner: '',
  start_date: new Date().toISOString().slice(0, 10),
  end_date: new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10),
  progress: 0, tagsInput: '',
};

function fromInitiative(it: Initiative): FormState {
  return {
    title: it.title, description: it.description ?? '', category: it.category, status: it.status,
    priority: it.priority, owner: it.owner, start_date: it.start_date, end_date: it.end_date,
    progress: it.progress, tagsInput: (it.tags ?? []).join('، '),
  };
}

const FIELD = 'h-10 w-full rounded-xl border border-border bg-surface-2 px-3 text-sm text-text placeholder:text-muted transition-colors hover:border-primary/50 focus:border-primary focus:outline-none';
const LABEL = 'mb-1.5 block text-xs font-medium text-muted';

export function Modal({ open, initiative, onClose, onSubmit }: ModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) { setForm(initiative ? fromInitiative(initiative) : EMPTY); setError(null); }
  }, [open, initiative]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const dateError = new Date(form.end_date) < new Date(form.start_date);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('عنوان ابتکار الزامی است.'); return; }
    if (dateError) { setError('تاریخ پایان باید پس از تاریخ شروع باشد.'); return; }
    setSaving(true); setError(null);
    const tags = form.tagsInput.split(/[،,]/).map((t) => t.trim()).filter(Boolean);
    const payload: InitiativeInput = {
      title: form.title.trim(), description: form.description.trim() || null,
      category: form.category, status: form.status, priority: form.priority,
      owner: form.owner.trim() || 'تعیین نشده', start_date: form.start_date, end_date: form.end_date,
      progress: Number(form.progress), tags,
    };
    try { await onSubmit(payload); onClose(); }
    catch (err) { setError(err instanceof Error ? err.message : 'خطا در ذخیره‌سازی'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-fade-up relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface/95 px-6 py-4 backdrop-blur">
          <h2 className="text-lg font-bold text-text">{initiative ? 'ویرایش ابتکار' : 'ابتکار جدید'}</h2>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-text"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={submit} className="space-y-5 p-6">
          <div>
            <label className={LABEL}>عنوان *</label>
            <input className={FIELD} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="مثلاً: مهاجرت به میکروسرویس‌ها" autoFocus />
          </div>
          <div>
            <label className={LABEL}>توضیحات</label>
            <textarea className={`${FIELD} h-20 resize-none py-2.5`} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="شرح مختصر اهداف و محدوده ابتکار…" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label className={LABEL}>دسته‌بندی</label><select className={FIELD} value={form.category} onChange={(e) => set('category', e.target.value as Category)}>{Object.entries(CATEGORIES).map(([k, m]) => (<option key={k} value={k}>{m.label}</option>))}</select></div>
            <div><label className={LABEL}>وضعیت</label><select className={FIELD} value={form.status} onChange={(e) => set('status', e.target.value as Status)}>{Object.entries(STATUSES).map(([k, m]) => (<option key={k} value={k}>{m.label}</option>))}</select></div>
            <div><label className={LABEL}>اولویت</label><select className={FIELD} value={form.priority} onChange={(e) => set('priority', e.target.value as Priority)}>{Object.entries(PRIORITIES).map(([k, m]) => (<option key={k} value={k}>{m.label}</option>))}</select></div>
            <div><label className={LABEL}>مسئول</label><input className={FIELD} value={form.owner} onChange={(e) => set('owner', e.target.value)} placeholder="نام مسئول پروژه" /></div>
            <div><label className={LABEL}>تاریخ شروع</label><input type="date" className={FIELD} value={form.start_date} onChange={(e) => set('start_date', e.target.value)} /></div>
            <div><label className={LABEL}>تاریخ پایان</label><input type="date" className={`${FIELD} ${dateError ? 'border-red-500/50' : ''}`} value={form.end_date} onChange={(e) => set('end_date', e.target.value)} /></div>
          </div>
          <div>
            <label className={LABEL}>پیشرفت ({toFa(form.progress)}٪)</label>
            <input type="range" min={0} max={100} step={5} value={form.progress} onChange={(e) => set('progress', Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label className={LABEL}><span className="flex items-center gap-1.5"><Tag className="h-3.5 w-3.5" /> برچسب‌ها (با کاما جدا کنید)</span></label>
            <input className={FIELD} value={form.tagsInput} onChange={(e) => set('tagsInput', e.target.value)} placeholder="معماری، داکر، kubernetes" />
          </div>
          {error && <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">{error}</div>}
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <button type="button" onClick={onClose} className="rounded-xl border border-border bg-surface-2 px-5 py-2.5 text-sm font-medium text-text-soft transition-colors hover:bg-surface">انصراف</button>
            <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-text shadow-lg transition-all hover:brightness-110 active:scale-95 disabled:opacity-60">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {initiative ? 'ذخیره تغییرات' : 'افزودن ابتکار'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


