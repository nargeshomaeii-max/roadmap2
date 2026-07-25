import {
  CalendarRange, ChevronLeft, GitBranch, History, LayoutDashboard,
  Settings as SettingsIcon, Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type Section =
  | 'dashboard'
  | 'calendar'
  | 'snapshots'
  | 'matrix'
  | 'history'
  | 'users'
  | 'settings';

export interface NavItem {
  id: Section;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  group: 'workspace' | 'management';
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'داشبورد نقشه راه', icon: LayoutDashboard, group: 'workspace' },
  { id: 'calendar', label: 'تقویم', icon: CalendarRange, group: 'management' },
  { id: 'snapshots', label: 'آرشیو نسخه‌ها', icon: ChevronLeft, group: 'management' },
  { id: 'matrix', label: 'ماتریس توانمندی', icon: GitBranch, group: 'management' },
  { id: 'history', label: 'تاریخچه تغییرات', icon: History, group: 'management' },
  { id: 'users', label: 'کاربران', icon: Users, group: 'management', adminOnly: true },
  { id: 'settings', label: 'تنظیمات', icon: SettingsIcon, group: 'management' },
];

export const SECTION_TITLES: Record<Section, string> = {
  dashboard: 'داشبورد نقشه راه',
  calendar: 'تقویم رویدادها',
  snapshots: 'آرشیو نسخه‌ها',
  matrix: 'ماتریس توانمندی و تحلیل راهبردی',
  history: 'تاریخچه تغییرات',
  users: 'مدیریت کاربران',
  settings: 'تنظیمات',
};
