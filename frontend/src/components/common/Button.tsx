import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'heroPrimary'
  | 'heroOutline'
  | 'heroGhost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  children: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-agri-primary text-white hover:bg-agri-primaryDark active:bg-agri-primaryDark shadow-sm',
  secondary:
    'bg-agri-secondary text-agri-primaryDark hover:bg-agri-tint active:bg-agri-tint border border-agri-tint',
  outline:
    'bg-white text-agri-primary border border-agri-primary/30 hover:bg-agri-secondary/60',
  ghost: 'bg-transparent text-agri-ink hover:bg-agri-secondary/70',
  heroPrimary:
    'bg-white text-agri-primaryDark hover:bg-agri-secondary active:bg-agri-tint shadow-sm focus-visible:outline-white',
  heroOutline:
    'bg-agri-primaryDark text-white border border-white/60 hover:bg-agri-primaryDark/85 active:bg-agri-primaryDark focus-visible:outline-white',
  heroGhost:
    'bg-transparent text-white border border-transparent hover:bg-white/15 active:bg-white/20 focus-visible:outline-white',
};

export function Button({
  variant = 'primary',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55',
        variantStyles[variant],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}
