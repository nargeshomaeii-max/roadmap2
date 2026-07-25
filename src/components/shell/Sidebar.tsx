import { memo } from 'react';
import {
  ChevronLeft, ChevronRight, Layers, LogOut, X,
} from 'lucide-react';
import { NAV_ITEMS, type Section } from '@/lib/nav';
import { useAuth } from '@/store/AppContext';
import type { Role } from '@/lib/types';

interface SidebarProps {
  section: Section;
  onSection: (s: Section) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onProfile: () => void;
}

const ROLE_LABEL: Record<Role, string> = {
  admin: 'مدیر',
  manager: 'سرپرست',
  viewer: 'بیننده',
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] ?? '') + (parts[1][0] ?? '');
  return name.slice(0, 2);
}

function SidebarBase({
  section,
  onSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onProfile,
}: SidebarProps) {
  const { user, logout } = useAuth();
  if (!user) return null;

  const workspace = NAV_ITEMS.filter((n) => n.group === 'workspace');
  const management = NAV_ITEMS.filter(
    (n) => n.group === 'management' && (!n.adminOnly || user.role === 'admin'),
  );

  const NavGroup = ({ title, items }: { title: string; items: typeof NAV_ITEMS }) => (
    <div className="space-y-1">
      {!collapsed && (
        <p className="px-3 pb-1.5 pt-3 text-[10px] font-bold uppercase tracking-wider text-muted/70">
          {title}
        </p>
      )}
      {collapsed && <div className="mx-3 my-2 border-t border-border/60" />}
      {items.map((item) => {
        const Icon = item.icon;
        const active = section === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              onSection(item.id);
              onCloseMobile();
            }}
            title={collapsed ? item.label : undefined}
            className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
              active
                ? 'bg-primary text-primary-text shadow-md'
                : 'text-text-soft hover:bg-surface-2 hover:text-text'
            } ${collapsed ? 'justify-center' : ''}`}
          >
            <Icon className="h-5 w-5 shrink-0" strokeWidth={active ? 2.4 : 2} />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 right-0 z-50 flex flex-col border-l border-border bg-surface transition-all duration-300 lg:static lg:translate-x-0 ${
          collapsed ? 'w-[76px]' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand */}
        <div className={`flex items-center gap-3 border-b border-border p-4 ${collapsed ? 'justify-center' : ''}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-md ring-1 ring-border">
            <img src="/1561069897_X2nN7.jpg" alt="لوگو" className="h-full w-full object-contain" />
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-text">شرکت گاز مرکزی</p>
              <p className="truncate text-[10px] text-muted">نقشه راه فناوری</p>
            </div>
          )}
          <button
            onClick={onCloseMobile}
            className="text-muted hover:text-text lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-2">
          <NavGroup title="فضای کاری" items={workspace} />
          <div className="mx-3 my-3 border-t border-border/60" />
          <NavGroup title="مدیریت" items={management} />
        </nav>

        {/* Collapse toggle (desktop) */}
        <button
          onClick={onToggleCollapse}
          className="hidden items-center justify-center gap-2 border-t border-border py-3 text-xs text-muted transition-colors hover:bg-surface-2 hover:text-text lg:flex"
        >
          {collapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          {!collapsed && 'جمع کردن'}
        </button>

        {/* User card */}
        <div className="border-t border-border p-3">
          <button
            onClick={onProfile}
            className={`flex w-full items-center gap-3 rounded-xl p-2 text-right transition-colors hover:bg-surface-2 ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-text">
              {initials(user.name)}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-text">{user.name}</p>
                <p className="truncate text-[10px] text-muted">{ROLE_LABEL[user.role]}</p>
              </div>
            )}
          </button>
          {!collapsed && (
            <button
              onClick={logout}
              className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
            >
              <LogOut className="h-3.5 w-3.5" />
              خروج از حساب
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

export const Sidebar = memo(SidebarBase);

// Re-export icon for header mobile toggle
export { Layers };
