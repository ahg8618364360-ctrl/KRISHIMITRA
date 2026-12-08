import type { InputHTMLAttributes, ReactNode } from 'react';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  prefixText?: string;
  trailingElement?: ReactNode;
}

export function FormField({
  id,
  label,
  hint,
  error,
  prefixText,
  trailingElement,
  className = '',
  ...inputProps
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-agri-ink">
        {label}
      </label>

      <div
        className={[
          'flex min-h-[50px] items-center overflow-hidden rounded-xl border bg-white transition-colors focus-within:border-agri-primary focus-within:ring-2 focus-within:ring-agri-primary/20',
          error ? 'border-red-600' : 'border-agri-border',
        ].join(' ')}
      >
        {prefixText ? (
          <span className="border-r border-agri-border bg-agri-bg px-3.5 py-3 text-sm font-semibold text-agri-muted">
            {prefixText}
          </span>
        ) : null}

        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={[
            'w-full bg-transparent px-3.5 py-3 text-base text-agri-ink placeholder:text-agri-muted/70 focus:outline-none',
            className,
          ].join(' ')}
          {...inputProps}
        />

        {trailingElement ? <div className="pr-2">{trailingElement}</div> : null}
      </div>

      {hint ? (
        <p id={hintId} className="text-xs text-agri-muted">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
