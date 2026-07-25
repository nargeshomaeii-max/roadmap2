import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuditAction, AuditEntry, Settings, UserAccount } from '@/lib/types';
import { uid } from '@/lib/format';

/* ---------------- storage helpers ---------------- */

const KEY_USERS = 'tr_users';
const KEY_SESSION = 'tr_session';
const KEY_SETTINGS = 'tr_settings';
const KEY_AUDIT = 'tr_audit';
const KEY_SNAPSHOTS = 'tr_snapshots';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save<T>(key: string, value: T): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

/* ---------------- auth ---------------- */

export interface AuthContextValue {
  user: UserAccount | null;
  users: UserAccount[];
  login: (username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  addUser: (u: Omit<UserAccount, 'id'>) => { ok: boolean; error?: string };
  changePassword: (id: string, password: string) => void;
  updateProfile: (id: string, patch: Partial<Pick<UserAccount, 'name' | 'role' | 'email'>>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEFAULT_USERS: UserAccount[] = [
  { id: 'u1', username: 'admin', password: 'admin', name: 'مدیر سیستم', role: 'admin', email: 'admin@tr.local' },
  { id: 'u2', username: 'manager', password: 'manager', name: 'سرپرست فناوری', role: 'manager', email: 'manager@tr.local' },
];

function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const stored = load<UserAccount[]>(KEY_USERS, []);
    if (stored.length > 0) return stored;
    save(KEY_USERS, DEFAULT_USERS);
    return DEFAULT_USERS;
  });
  const [user, setUser] = useState<UserAccount | null>(() => {
    const session = load<{ id: string } | null>(KEY_SESSION, null);
    if (!session) return null;
    const list = load<UserAccount[]>(KEY_USERS, DEFAULT_USERS);
    return list.find((u) => u.id === session.id) ?? null;
  });

  const login = useCallback(
    (username: string, password: string) => {
      const found = users.find(
        (u) => u.username === username.trim() && u.password === password,
      );
      if (!found) return { ok: false, error: 'نام کاربری یا رمز عبور نادرست است.' };
      setUser(found);
      save(KEY_SESSION, { id: found.id });
      return { ok: true };
    },
    [users],
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(KEY_SESSION);
  }, []);

  const addUser = useCallback(
    (u: Omit<UserAccount, 'id'>) => {
      if (users.some((x) => x.username === u.username.trim())) {
        return { ok: false, error: 'این نام کاربری قبلاً ثبت شده است.' };
      }
      const next: UserAccount = { ...u, username: u.username.trim(), id: uid() };
      setUsers((prev) => {
        const updated = [...prev, next];
        save(KEY_USERS, updated);
        return updated;
      });
      return { ok: true };
    },
    [users],
  );

  const changePassword = useCallback((id: string, password: string) => {
    setUsers((prev) => {
      const updated = prev.map((u) => (u.id === id ? { ...u, password } : u));
      save(KEY_USERS, updated);
      return updated;
    });
    setUser((cur) => (cur && cur.id === id ? { ...cur, password } : cur));
  }, []);

  const updateProfile = useCallback(
    (id: string, patch: Partial<Pick<UserAccount, 'name' | 'role' | 'email'>>) => {
      setUsers((prev) => {
        const updated = prev.map((u) => (u.id === id ? { ...u, ...patch } : u));
        save(KEY_USERS, updated);
        return updated;
      });
      setUser((cur) => (cur && cur.id === id ? { ...cur, ...patch } : cur));
    },
    [],
  );

  const value = useMemo(
    () => ({ user, users, login, logout, addUser, changePassword, updateProfile }),
    [user, users, login, logout, addUser, changePassword, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* ---------------- settings ---------------- */

export interface SettingsContextValue {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  compact: false,
  animations: true,
  defaultYear: new Date().getFullYear(),
  defaultZoom: 'monthly',
  postSaveMessage: true,
};

function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...load<Partial<Settings>>(KEY_SETTINGS, {}),
  }));

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      save(KEY_SETTINGS, next);
      return next;
    });
  }, []);

  // apply theme + toggles to <html>
  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle('dark', settings.theme === 'dark');
    el.classList.toggle('compact', settings.compact);
    el.classList.toggle('no-anim', !settings.animations);
  }, [settings.theme, settings.compact, settings.animations]);

  const value = useMemo(() => ({ settings, update }), [settings, update]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

/* ---------------- audit log ---------------- */

export interface AuditContextValue {
  entries: AuditEntry[];
  log: (action: AuditAction, description: string) => void;
  clear: () => void;
}

const AuditContext = createContext<AuditContextValue | null>(null);

function AuditProvider({
  children,
  currentUser,
}: {
  children: ReactNode;
  currentUser: string;
}) {
  const [entries, setEntries] = useState<AuditEntry[]>(() =>
    load<AuditEntry[]>(KEY_AUDIT, []),
  );

  const log = useCallback(
    (action: AuditAction, description: string) => {
      setEntries((prev) => {
        const entry: AuditEntry = {
          id: uid(),
          action,
          user: currentUser || 'سیستم',
          description,
          timestamp: new Date().toISOString(),
        };
        const next = [entry, ...prev].slice(0, 500);
        save(KEY_AUDIT, next);
        return next;
      });
    },
    [currentUser],
  );

  const clear = useCallback(() => {
    setEntries([]);
    save(KEY_AUDIT, []);
  }, []);

  const value = useMemo(() => ({ entries, log, clear }), [entries, log, clear]);
  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>;
}

/* ---------------- snapshots ---------------- */

import type { Snapshot, Initiative } from '@/lib/types';

export interface SnapshotsContextValue {
  snapshots: Snapshot[];
  create: (title: string, items: Initiative[]) => Snapshot;
  remove: (id: string) => void;
}

const SnapshotsContext = createContext<SnapshotsContextValue | null>(null);

function SnapshotsProvider({ children }: { children: ReactNode }) {
  const [snapshots, setSnapshots] = useState<Snapshot[]>(() =>
    load<Snapshot[]>(KEY_SNAPSHOTS, []),
  );

  const create = useCallback((title: string, items: Initiative[]): Snapshot => {
    const snap: Snapshot = {
      id: uid(),
      title: title.trim() || `نسخه ${new Date().toLocaleString('fa-IR')}`,
      items: JSON.parse(JSON.stringify(items)) as Initiative[],
      createdAt: new Date().toISOString(),
      user: '—',
    };
    setSnapshots((prev) => {
      const next = [snap, ...prev];
      save(KEY_SNAPSHOTS, next);
      return next;
    });
    return snap;
  }, []);

  const remove = useCallback((id: string) => {
    setSnapshots((prev) => {
      const next = prev.filter((s) => s.id !== id);
      save(KEY_SNAPSHOTS, next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ snapshots, create, remove }), [snapshots, create, remove]);
  return <SnapshotsContext.Provider value={value}>{children}</SnapshotsContext.Provider>;
}

/* ---------------- combined provider ---------------- */

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <AuthProvider>
        <Bridge>
          <SnapshotsProvider>{children}</SnapshotsProvider>
        </Bridge>
      </AuthProvider>
    </SettingsProvider>
  );
}

// Audit needs the current user; wrap to read it after AuthProvider mounts.
function Bridge({ children }: { children: ReactNode }) {
  const auth = useContext(AuthContext)!;
  return (
    <AuditProvider currentUser={auth.user?.name ?? 'سیستم'}>
      {children}
    </AuditProvider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AppProviders');
  return ctx;
}
export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within AppProviders');
  return ctx;
}
export function useAudit() {
  const ctx = useContext(AuditContext);
  if (!ctx) throw new Error('useAudit must be used within AppProviders');
  return ctx;
}
export function useSnapshots() {
  const ctx = useContext(SnapshotsContext);
  if (!ctx) throw new Error('useSnapshots must be used within AppProviders');
  return ctx;
}
