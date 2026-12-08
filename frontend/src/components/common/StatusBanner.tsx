import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

type BannerTone = 'notice' | 'info' | 'success';

interface StatusBannerProps {
  tone?: BannerTone;
  title: string;
  body: string;
  className?: string;
}

const toneClasses: Record<BannerTone, { container: string; iconColor: string }> = {
  notice: {
    container: 'border-agri-amberBorder bg-agri-amberBg text-agri-amberText',
    iconColor: 'text-agri-amberText',
  },
  info: {
    container: 'border-agri-tint bg-agri-secondary text-agri-primaryDark',
    iconColor: 'text-agri-primary',
  },
  success: {
    container: 'border-agri-leaf/40 bg-agri-secondary text-agri-primaryDark',
    iconColor: 'text-agri-primary',
  },
};

export function StatusBanner({
  tone = 'notice',
  title,
  body,
  className = '',
}: StatusBannerProps) {
  const styles = toneClasses[tone];
  const Icon =
    tone === 'success' ? CheckCircle2 : tone === 'info' ? Info : AlertTriangle;

  return (
    <div
      role="status"
      className={[
        'flex items-start gap-3 rounded-2xl border p-4',
        styles.container,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Icon className={['mt-0.5 h-5 w-5 shrink-0', styles.iconColor].join(' ')} aria-hidden="true" />
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold leading-snug">{title}</p>
        <p className="text-sm leading-relaxed opacity-95">{body}</p>
      </div>
    </div>
  );
}
