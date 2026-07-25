export type Category =
  | 'infrastructure'
  | 'data'
  | 'ai'
  | 'security'
  | 'platform'
  | 'application';

export type Status =
  | 'exploring'
  | 'planning'
  | 'in_progress'
  | 'on_hold'
  | 'completed';

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export type ViewMode = 'timeline' | 'board' | 'table';

export type TimeZoom = 'monthly' | 'quarterly' | 'yearly';

export type Theme = 'light' | 'dark';

export interface Initiative {
  id: string;
  title: string;
  description: string | null;
  category: Category;
  status: Status;
  priority: Priority;
  owner: string;
  start_date: string; // ISO date
  end_date: string;   // ISO date
  progress: number;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

export type InitiativeInput = Omit<Initiative, 'id' | 'created_at' | 'updated_at'>;

export interface CategoryMeta { label: string; color: string; soft: string; text: string; dot: string; }
export interface StatusMeta { label: string; soft: string; text: string; border: string; dot: string; }
export interface PriorityMeta { label: string; soft: string; text: string; }

export const CATEGORIES: Record<Category, CategoryMeta> = {
  infrastructure: { label: 'زیرساخت', color: '#0ea5e9', soft: 'bg-sky-500/10', text: 'text-sky-600 dark:text-sky-300', dot: 'bg-sky-500' },
  data:           { label: 'داده',     color: '#14b8a6', soft: 'bg-teal-500/10', text: 'text-teal-600 dark:text-teal-300', dot: 'bg-teal-500' },
  ai:             { label: 'هوش مصنوعی', color: '#f59e0b', soft: 'bg-amber-500/10', text: 'text-amber-600 dark:text-amber-300', dot: 'bg-amber-500' },
  security:       { label: 'امنیت',    color: '#ef4444', soft: 'bg-red-500/10', text: 'text-red-600 dark:text-red-300', dot: 'bg-red-500' },
  platform:       { label: 'پلتفرم',   color: '#6366f1', soft: 'bg-indigo-500/10', text: 'text-indigo-600 dark:text-indigo-300', dot: 'bg-indigo-500' },
  application:    { label: 'اپلیکیشن', color: '#ec4899', soft: 'bg-pink-500/10', text: 'text-pink-600 dark:text-pink-300', dot: 'bg-pink-500' },
};

export const STATUSES: Record<Status, StatusMeta> = {
  exploring:   { label: 'کاوش',        soft: 'bg-slate-500/10', text: 'text-slate-600 dark:text-slate-300', border: 'border-slate-500/20', dot: 'bg-slate-400' },
  planning:    { label: 'برنامه‌ریزی',  soft: 'bg-blue-500/10',  text: 'text-blue-600 dark:text-blue-300',  border: 'border-blue-500/20',  dot: 'bg-blue-400' },
  in_progress: { label: 'در حال اجرا', soft: 'bg-cyan-500/10',  text: 'text-cyan-600 dark:text-cyan-300',  border: 'border-cyan-500/20',  dot: 'bg-cyan-400' },
  on_hold:     { label: 'متوقف',       soft: 'bg-amber-500/10', text: 'text-amber-600 dark:text-amber-300', border: 'border-amber-500/20', dot: 'bg-amber-400' },
  completed:   { label: 'تکمیل‌شده',   soft: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-300', border: 'border-emerald-500/20', dot: 'bg-emerald-400' },
};

export const PRIORITIES: Record<Priority, PriorityMeta> = {
  low:      { label: 'کم',     soft: 'bg-slate-500/10',  text: 'text-slate-600 dark:text-slate-300' },
  medium:   { label: 'متوسط',  soft: 'bg-blue-500/10',   text: 'text-blue-600 dark:text-blue-300' },
  high:     { label: 'زیاد',   soft: 'bg-orange-500/10', text: 'text-orange-600 dark:text-orange-300' },
  critical: { label: 'حیاتی',  soft: 'bg-red-500/10',    text: 'text-red-600 dark:text-red-300' },
};

export const CATEGORY_LIST = Object.keys(CATEGORIES) as Category[];
export const STATUS_LIST = Object.keys(STATUSES) as Status[];
export const PRIORITY_LIST = Object.keys(PRIORITIES) as Priority[];

/* ---- Auth ---- */
export type Role = 'admin' | 'manager' | 'viewer';

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  name: string;
  role: Role;
  email: string;
}

/* ---- Settings ---- */
export interface Settings {
  theme: Theme;
  compact: boolean;
  animations: boolean;
  defaultYear: number;
  defaultZoom: TimeZoom;
  postSaveMessage: boolean;
}

/* ---- Audit log ---- */
export type AuditAction =
  | 'create' | 'update' | 'delete' | 'move' | 'snapshot' | 'login' | 'logout' | 'settings';

export interface AuditEntry {
  id: string;
  action: AuditAction;
  user: string;
  description: string;
  timestamp: string;
}

/* ---- Snapshot ---- */
export interface Snapshot {
  id: string;
  title: string;
  items: Initiative[];
  createdAt: string;
  user: string;
}
