import { useState } from 'react';
import { AppProviders, useAuth, useSettings } from '@/store/AppContext';
import { Intro } from '@/components/auth/Intro';
import { Login } from '@/components/auth/Login';
import { Sidebar } from '@/components/shell/Sidebar';
import { Header } from '@/components/shell/Header';
import { ProfilePanel } from '@/components/shell/ProfilePanel';
import { DashboardPage } from '@/pages/DashboardPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { UsersPage } from '@/pages/UsersPage';
import type { Section } from '@/lib/nav';

function AuthedApp() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [screen, setScreen] = useState<'intro' | 'login'>('intro');
  const [section, setSection] = useState<Section>('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [year, setYear] = useState(settings.defaultYear);

  if (!user) {
    if (screen === 'intro') return <Intro onEnter={() => setScreen('login')} />;
    return <Login onBack={() => setScreen('intro')} />;
  }

  const renderSection = () => {
    switch (section) {
      case 'dashboard': return <DashboardPage year={year} />;
      case 'settings': return <SettingsPage />;
      case 'history': return <HistoryPage />;
      case 'users': return user.role === 'admin' ? <UsersPage /> : <DashboardPage year={year} />;
      default: return <Placeholder title="در حال توسعه" desc="این بخش به‌زودی اضافه می‌شود." />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <Sidebar
        section={section}
        onSection={setSection}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onProfile={() => setProfileOpen(true)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          section={section}
          onToggleMobileSidebar={() => setMobileOpen(true)}
          year={year}
          onYearChange={setYear}
          onPrevYear={() => setYear((y) => y - 1)}
          onNextYear={() => setYear((y) => y + 1)}
        />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="animate-fade-up">{renderSection()}</div>
        </main>
      </div>
      <ProfilePanel open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}

function Placeholder({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface py-24 text-center">
      <h2 className="text-lg font-bold text-text">{title}</h2>
      <p className="mt-1 text-sm text-muted">{desc}</p>
    </div>
  );
}

export default function App() {
  return (
    <AppProviders>
      <AuthedApp />
    </AppProviders>
  );
}
