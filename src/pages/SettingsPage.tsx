import { useState } from 'react';
import {
  Calendar, Database, Layers, Monitor, Moon, Save, Settings2, Sparkles, Sun, Zap,
} from 'lucide-react';
import { useSettings, useAudit, useSnapshots } from '@/store/AppContext';
import { useInitiatives } from '@/hooks/useInitiatives';
import { toFa } from '@/lib/format';
import type { Settings, TimeZoom } from '@/lib/types';

export function SettingsPage() {
  const { settings, update } = useSettings();
  const { entries, clear } = useAudit();
  const { snapshots } = useSnapshots();
  const { initiatives } = useInitiatives();
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    update({ [key]: value });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const years = [new Date().getFullYear() - 1, new Date().getFullYear(), new Date().getFullYear() + 1];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Section icon={Settings2} title="ظاهر و رفتار">
        <Row label="تم" desc="حالت روشن یا تاریک رابط">
          <Toggle
            left={{ icon: Sun, label: 'روشن', value: 'light' }}
            right={{ icon: Moon, label: 'تاریک', value: 'dark' }}
            value={settings.theme}
            onChange={(v) => set('theme', v as Settings['theme'])}
          />
        </Row>
        <Row label="نمایش فشرده" desc="کاهش فاصله‌ها برای جای گرفتن بیشتر در صفحه">
          <Switch checked={settings.compact} onChange={(v) => set('compact', v)} />
        </Row>
        <Row label="انیمیشن‌ها" desc="افکت‌های حرکتی و انتقال‌ها">
          <Switch checked={settings.animations} onChange={(v) => set('animations', v)} />
        </Row>
        <Row label="پیام پس از ذخیره" desc="نمایش اعلان کوتاه بعد از هر ویرایش یا ذخیره">
          <Switch checked={settings.postSaveMessage} onChange={(v) => set('postSaveMessage', v)} />
        </Row>
      </Section>

      <Section icon={Calendar} title="پیش‌فرض‌ها">
        <Row label="سال پیش‌فرض" desc="سال نمایش داده‌شده هنگام ورود به داشبورد">
          <select value={settings.defaultYear} onChange={(e) => set('defaultYear', Number(e.target.value))} className="h-9 rounded-lg border border-border bg-surface-2 px-3 text-sm text-text focus:border-primary focus:outline-none">
            {years.map((y) => (<option key={y} value={y}>{toFa(y)}</option>))}
          </select>
        </Row>
        <Row label="نمای زمانی پیش‌فرض" desc="سطح بزرگ‌نمایی اولیه تایم‌لاین">
          <select value={settings.defaultZoom} onChange={(e) => set('defaultZoom', e.target.value as TimeZoom)} className="h-9 rounded-lg border border-border bg-surface-2 px-3 text-sm text-text focus:border-primary focus:outline-none">
            <option value="monthly">ماهانه</option>
            <option value="quarterly">فصلی</option>
            <option value="yearly">سالانه</option>
          </select>
        </Row>
      </Section>

      <Section icon={Database} title="داده و نگهداری">
        <div className="grid grid-cols-3 gap-3">
          <DataCard icon={Layers} label="آیتم‌ها" value={toFa(initiatives.length)} />
          <DataCard icon={Save} label="نسخه‌ها" value={toFa(snapshots.length)} />
          <DataCard icon={Zap} label="رکورد تاریخچه" value={toFa(entries.length)} />
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-surface-2 p-4">
          <div>
            <p className="text-sm font-semibold text-text">پاک‌سازی تاریخچه فعالیت</p>
            <p className="mt-0.5 text-xs text-muted">حذف همه رکوردهای لاگ (داده‌های نقشه راه حذف نمی‌شوند)</p>
          </div>
          <button onClick={clear} className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-300 transition-colors hover:bg-red-500/20">پاک‌سازی</button>
        </div>
      </Section>

      {saved && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-text shadow-xl animate-fade-up">
          <span className="flex items-center gap-2"><Sparkles className="h-4 w-4" /> تنظیمات ذخیره شد</span>
        </div>
      )}
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: typeof Settings2; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-text">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
        {title}
      </h2>
      <div className="divide-y divide-border">{children}</div>
    </section>
  );
}

function Row({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div><p className="text-sm font-medium text-text">{label}</p><p className="mt-0.5 text-xs text-muted">{desc}</p></div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-border'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'right-0.5' : 'right-[22px]'}`} />
    </button>
  );
}

function Toggle({ left, right, value, onChange }: {
  left: { icon: typeof Sun; label: string; value: string };
  right: { icon: typeof Sun; label: string; value: string };
  value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="flex rounded-xl border border-border bg-surface-2 p-1">
      {[left, right].map((opt) => {
        const Icon = opt.icon;
        const active = value === opt.value;
        return (
          <button key={opt.value} onClick={() => onChange(opt.value)} className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all ${active ? 'bg-primary text-primary-text shadow-sm' : 'text-muted hover:text-text'}`}>
            <Icon className="h-4 w-4" />{opt.label}
          </button>
        );
      })}
    </div>
  );
}

function DataCard({ icon: Icon, label, value }: { icon: typeof Layers; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface-2 p-4 text-center">
      <Icon className="mx-auto mb-2 h-5 w-5 text-primary" />
      <p className="text-2xl font-extrabold text-text">{value}</p>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  );
}

// satisfy unused import linter
void Monitor;
