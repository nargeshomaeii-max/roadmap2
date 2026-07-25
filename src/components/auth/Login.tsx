import { useState } from 'react';
import { Eye, EyeOff, Lock, LogIn, User2 } from 'lucide-react';
import { useAuth } from '@/store/AppContext';
import { toFa } from '@/lib/format';

interface LoginProps {
  onBack: () => void;
}

export function Login({ onBack }: LoginProps) {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [captcha, setCaptcha] = useState(() => makeCaptcha());
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [errKind, setErrKind] = useState<'captcha' | 'creds' | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrKind(null);
    if (Number(captchaAnswer) !== captcha.answer) {
      setError('پاسخ کپچا نادرست است.');
      setErrKind('captcha');
      setCaptcha(makeCaptcha());
      setCaptchaAnswer('');
      return;
    }
    const res = login(username, password);
    if (!res.ok) {
      setError(res.error ?? 'ورود ناموفق بود.');
      setErrKind('creds');
      setCaptcha(makeCaptcha());
      setCaptchaAnswer('');
      return;
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg p-4">
      {/* Aurora blobs */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-32 right-1/3 h-[400px] w-[400px] animate-aurora rounded-full blur-[100px]" style={{ background: 'var(--aurora-1)' }} />
        <div className="absolute bottom-0 left-1/4 h-[320px] w-[320px] animate-aurora rounded-full blur-[100px]" style={{ background: 'var(--aurora-2)', animationDelay: '5s' }} />
      </div>

      <div className="w-full max-w-md animate-fade-up rounded-3xl border border-border bg-surface p-8 shadow-[var(--shadow-card)]">

        {/* Org header */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <button onClick={onBack} className="mb-1 self-start text-xs text-muted hover:text-text transition-colors">
            → بازگشت
          </button>
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2 shadow-lg ring-2 ring-border">
            <img
              src="/1561069897_X2nN7.jpg"
              alt="لوگو شرکت گاز"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-text">شرکت گاز استان مرکزی</h1>
            <p className="mt-0.5 text-xs text-muted">سامانه مدیریت نقشه راه فناوری</p>
          </div>
          <div className="mt-1 h-px w-full bg-border" />
          <p className="text-sm font-semibold text-text-soft">ورود به سامانه</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">نام کاربری</label>
            <div className="relative">
              <User2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-surface-2 pr-10 pl-3 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
                placeholder="نام کاربری"
                autoFocus
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">رمز عبور</label>
            <div className="relative">
              <Lock className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-surface-2 pr-10 pl-10 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
                placeholder="••••••"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted hover:text-text"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">تأیید امنیتی</label>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 p-3">
              <span className="select-none rounded-lg bg-primary/10 px-3 py-2 text-base font-bold text-primary">
                {toFa(captcha.a)} + {toFa(captcha.b)} = ؟
              </span>
              <input
                value={captchaAnswer}
                onChange={(e) => setCaptchaAnswer(e.target.value)}
                className="h-10 flex-1 rounded-lg border border-border bg-surface px-3 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
                placeholder="پاسخ"
                inputMode="numeric"
              />
            </div>
          </div>

          {error && (
            <div
              className={`rounded-xl px-4 py-2.5 text-sm ${
                errKind === 'captcha'
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-300'
                  : 'bg-red-500/10 text-red-600 dark:text-red-300'
              }`}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary font-bold text-primary-text shadow-lg transition-all hover:brightness-110 active:scale-95"
          >
            <LogIn className="h-4 w-4" />
            ورود به سامانه
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-border bg-surface-2 p-3 text-xs text-muted">
          <p className="font-semibold text-text-soft">حساب‌های پیش‌فرض:</p>
          <p className="mt-1">مدیر: <code className="text-primary">admin / admin</code></p>
          <p>سرپرست: <code className="text-primary">manager / manager</code></p>
        </div>
      </div>
    </div>
  );
}

function makeCaptcha() {
  const a = Math.floor(Math.random() * 8) + 1;
  const b = Math.floor(Math.random() * 8) + 1;
  return { a, b, answer: a + b };
}
