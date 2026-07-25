import { useState } from 'react';
import { KeyRound, Shield, Trash2, UserPlus2, Users2 } from 'lucide-react';
import { useAuth } from '@/store/AppContext';
import { toFa } from '@/lib/format';
import type { Role } from '@/lib/types';

const ROLE_LABEL: Record<Role, string> = { admin: 'مدیر', manager: 'سرپرست', viewer: 'بیننده' };

export function UsersPage() {
  const { users, addUser, changePassword } = useAuth();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ username: '', name: '', email: '', password: '', role: 'manager' as Role });
  const [error, setError] = useState<string | null>(null);
  const [pwTarget, setPwTarget] = useState<{ id: string; name: string } | null>(null);
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  const submitAdd = () => {
    setError(null);
    if (!form.username.trim() || !form.password.trim() || !form.name.trim()) {
      setError('نام کاربری، نام و رمز عبور الزامی است.');
      return;
    }
    const res = addUser({ username: form.username, name: form.name, email: form.email, password: form.password, role: form.role });
    if (!res.ok) { setError(res.error ?? 'خطا'); return; }
    setForm({ username: '', name: '', email: '', password: '', role: 'manager' });
    setShowAdd(false);
  };

  const submitPw = () => {
    if (!pwTarget || !newPw.trim()) return;
    changePassword(pwTarget.id, newPw.trim());
    setPwMsg('رمز عبور تغییر یافت.');
    setNewPw(''); setPwTarget(null);
    setTimeout(() => setPwMsg(null), 2000);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Users2 className="h-5 w-5 text-primary" />
          {toFa(users.length)} حساب کاربری
        </div>
        <button onClick={() => setShowAdd((s) => !s)} className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-text shadow-lg transition-all hover:brightness-110 active:scale-95">
          <UserPlus2 className="h-4 w-4" /> افزودن کاربر
        </button>
      </div>

      {showAdd && (
        <div className="animate-fade-up rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h3 className="mb-4 text-sm font-bold text-text">حساب کاربری جدید</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="نام کاربری" value={form.username} onChange={(v) => setForm((f) => ({ ...f, username: v }))} />
            <Field label="نام کامل" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
            <Field label="ایمیل" value={form.email} onChange={(v) => setForm((f) => ({ ...f, email: v }))} />
            <Field label="رمز عبور" value={form.password} onChange={(v) => setForm((f) => ({ ...f, password: v }))} type="password" />
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">نقش</label>
              <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))} className="h-10 w-full rounded-xl border border-border bg-surface-2 px-3 text-sm text-text focus:border-primary focus:outline-none">
                {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (<option key={r} value={r}>{ROLE_LABEL[r]}</option>))}
              </select>
            </div>
          </div>
          {error && <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">{error}</p>}
          <div className="mt-4 flex gap-2">
            <button onClick={submitAdd} className="rounded-xl bg-primary px-5 py-2 text-sm font-bold text-primary-text">افزودن</button>
            <button onClick={() => setShowAdd(false)} className="rounded-xl border border-border bg-surface-2 px-5 py-2 text-sm text-text-soft">انصراف</button>
          </div>
        </div>
      )}

      {pwMsg && <div className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-300">{pwMsg}</div>}

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
        <table className="w-full text-right">
          <thead className="border-b border-border bg-surface-2 text-xs font-semibold text-muted">
            <tr><th className="px-4 py-3">کاربر</th><th className="px-4 py-3">نقش</th><th className="px-4 py-3">ایمیل</th><th className="px-4 py-3 text-center">عملیات</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border/40 transition-colors hover:bg-surface-2/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-text">{u.name.trim().slice(0, 2)}</span>
                    <div><p className="text-sm font-semibold text-text">{u.name}</p><p className="text-[11px] text-muted">{u.username}</p></div>
                  </div>
                </td>
                <td className="px-4 py-3"><span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary"><Shield className="h-3 w-3" />{ROLE_LABEL[u.role]}</span></td>
                <td className="px-4 py-3 text-sm text-muted">{u.email || '—'}</td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => { setPwTarget({ id: u.id, name: u.name }); setNewPw(''); }} className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-xs text-text-soft transition-colors hover:text-primary">
                    <KeyRound className="h-3.5 w-3.5" /> تغییر رمز
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pwTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setPwTarget(null)} />
          <div className="animate-fade-up relative w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-2xl">
            <h3 className="text-base font-bold text-text">تغییر رمز {pwTarget.name}</h3>
            <input value={newPw} onChange={(e) => setNewPw(e.target.value)} type="password" placeholder="رمز جدید" className="mt-4 h-10 w-full rounded-xl border border-border bg-surface-2 px-3 text-sm text-text focus:border-primary focus:outline-none" />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setPwTarget(null)} className="rounded-xl border border-border bg-surface-2 px-4 py-2 text-sm text-text-soft">انصراف</button>
              <button onClick={submitPw} className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-text">ذخیره</button>
            </div>
          </div>
        </div>
      )}
      <span className="hidden"><Trash2 /></span>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-muted">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-surface-2 px-3 text-sm text-text focus:border-primary focus:outline-none" />
    </div>
  );
}
