import { useState } from 'react';
import { LogOut, Mail, Shield, User2, X } from 'lucide-react';
import { useAuth } from '@/store/AppContext';
import type { Role } from '@/lib/types';

interface ProfilePanelProps {
  open: boolean;
  onClose: () => void;
}

const ROLE_LABEL: Record<Role, string> = { admin: 'مدیر', manager: 'سرپرست', viewer: 'بیننده' };

export function ProfilePanel({ open, onClose }: ProfilePanelProps) {
  const { user, updateProfile, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [saved, setSaved] = useState(false);

  if (!open || !user) return null;

  const save = () => {
    updateProfile(user.id, { name: name.trim() || user.name, email: email.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-slide-in relative h-full w-full max-w-md overflow-y-auto border-l border-border bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="text-base font-bold text-text">پروفایل کاربر</h2>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-text"><X className="h-5 w-5" /></button>
        </div>

        <div className="p-5">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary text-2xl font-extrabold text-primary-text shadow-lg">
              {(user.name.trim().slice(0, 2))}
            </div>
            <h3 className="mt-3 text-lg font-bold text-text">{user.name}</h3>
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Shield className="h-3 w-3" /> {ROLE_LABEL[user.role]}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">نام کامل</label>
              <div className="relative">
                <User2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-surface-2 pr-10 pl-3 text-sm text-text focus:border-primary focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">ایمیل</label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-surface-2 pr-10 pl-3 text-sm text-text focus:border-primary focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">نام کاربری</label>
              <input value={user.username} disabled className="h-10 w-full rounded-xl border border-border bg-surface-2 px-3 text-sm text-muted" />
            </div>

            <button onClick={save} className="h-10 w-full rounded-xl bg-primary font-bold text-primary-text shadow-lg transition-all hover:brightness-110 active:scale-95">
              {saved ? 'ذخیره شد!' : 'ذخیره تغییرات'}
            </button>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-sm font-semibold text-red-600 dark:text-red-300 transition-colors hover:bg-red-500/10">
              <LogOut className="h-4 w-4" /> خروج از حساب
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
