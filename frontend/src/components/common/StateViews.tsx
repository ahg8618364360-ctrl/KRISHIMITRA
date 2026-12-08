import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function LoadingState({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border border-agri-border bg-white p-8 text-center"
    >
      <Loader2 className="h-7 w-7 animate-spin text-agri-primary" aria-hidden="true" />
      <p className="text-sm font-medium text-agri-muted">{label}</p>
    </div>
  );
}

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, body, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-agri-border bg-agri-bg/70 p-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-agri-secondary text-agri-primary">
        {icon}
      </div>
      <div className="max-w-sm space-y-1">
        <p className="text-base font-semibold text-agri-ink">{title}</p>
        <p className="text-sm text-agri-muted">{body}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
