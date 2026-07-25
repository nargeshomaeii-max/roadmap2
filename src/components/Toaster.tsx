import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { Toast } from '@/hooks/useToast';

interface ToasterProps {
  toasts: Toast[];
  onDismiss: (id: number) => void;
}

const TONE: Record<Toast['tone'], { icon: typeof CheckCircle2; ring: string; text: string }> = {
  success: { icon: CheckCircle2, ring: 'border-emerald-500/30', text: 'text-emerald-600 dark:text-emerald-300' },
  error: { icon: XCircle, ring: 'border-red-500/30', text: 'text-red-600 dark:text-red-300' },
  info: { icon: Info, ring: 'border-sky-500/30', text: 'text-sky-600 dark:text-sky-300' },
};

export function Toaster({ toasts, onDismiss }: ToasterProps) {
  return (
    <div className="fixed bottom-5 left-5 z-[60] flex flex-col gap-2">
      {toasts.map((t) => {
        const cfg = TONE[t.tone];
        const Icon = cfg.icon;
        return (
          <div key={t.id} className={`animate-fade-up flex items-center gap-2.5 rounded-xl border ${cfg.ring} bg-surface px-4 py-3 text-sm shadow-2xl`}>
            <Icon className={`h-4 w-4 ${cfg.text}`} />
            <span className="text-text">{t.message}</span>
            <button onClick={() => onDismiss(t.id)} className="mr-1 text-muted transition-colors hover:text-text"><X className="h-3.5 w-3.5" /></button>
          </div>
        );
      })}
    </div>
  );
}
