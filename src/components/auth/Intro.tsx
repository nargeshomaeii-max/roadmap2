import {
  ArrowLeft, CalendarRange, GitBranch, Layers3, ShieldCheck,
} from 'lucide-react';

interface IntroProps {
  onEnter: () => void;
}

const FEATURES = [
  { icon: Layers3, title: 'نقشه راه تعاملی', desc: 'تایم‌لاین گانت با کشیدن و رها کردن، وابستگی‌ها و چهار نوع آیتم.' },
  { icon: GitBranch, title: 'تحلیل راهبردی', desc: 'ماتریس توانمندی و ارزیابی مولفه‌های اهمیت، ریسک و فوریت.' },
  { icon: CalendarRange, title: 'تقویم شمسی', desc: 'نمای ماهانه با رویدادهای تاریخ‌دار و ناوبری سریع.' },
  { icon: ShieldCheck, title: 'آرشیو نسخه‌ها', desc: 'ثبت لحظه‌ای وضعیت و گزارش چاپی PDF در هر زمان.' },
];

export function Intro({ onEnter }: IntroProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-bg">
      {/* Aurora background blobs */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div
          className="absolute -top-40 right-1/4 h-[480px] w-[480px] animate-aurora rounded-full blur-[120px]"
          style={{ background: 'var(--aurora-1)' }}
        />
        <div
          className="absolute top-1/3 left-0 h-[420px] w-[420px] animate-aurora rounded-full blur-[120px]"
          style={{ background: 'var(--aurora-2)', animationDelay: '4s' }}
        />
      </div>

      <div className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 py-12 text-center">

        {/* Logo + org name */}
        <div className="animate-fade-up mb-8 flex flex-col items-center gap-4">
          <div className="flex h-32 w-32 items-center justify-center rounded-3xl bg-white p-3 shadow-2xl ring-4 ring-border">
            <img
              src="/1561069897_X2nN7.jpg"
              alt="لوگو شرکت گاز"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
              شرکت گاز استان مرکزی
            </h1>
            <p className="mt-1 text-sm font-medium text-primary">
              سامانه مدیریت نقشه راه فناوری
            </p>
          </div>
        </div>

        <p
          className="animate-fade-up mt-2 max-w-2xl text-base text-muted sm:text-lg"
          style={{ animationDelay: '80ms' }}
        >
          ابزار جامع برای ترسیم، پایش و تحلیل راهبردی مسیر فناوری سازمان.
          از نقشه راه تعاملی تا تقویم شمسی، آرشیو نسخه‌ها و ماتریس توانمندی.
        </p>

        {/* Feature cards */}
        <div className="mt-12 grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="animate-fade-up rounded-2xl border border-border bg-surface p-5 text-right shadow-[var(--shadow-card)]"
                style={{ animationDelay: `${140 + i * 80}ms` }}
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-text">{f.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{f.desc}</p>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <button
          onClick={onEnter}
          className="animate-fade-up mt-12 flex items-center gap-2 rounded-2xl bg-primary px-8 py-3.5 text-base font-bold text-primary-text shadow-xl transition-all hover:brightness-110 active:scale-95"
          style={{ animationDelay: '500ms' }}
        >
          ورود به سامانه
          <ArrowLeft className="h-5 w-5" />
        </button>

        <p className="mt-8 text-xs text-muted">
          شرکت گاز استان مرکزی · سامانه نقشه راه فناوری
        </p>
      </div>
    </div>
  );
}
