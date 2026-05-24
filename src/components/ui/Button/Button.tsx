import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';

import { classNames } from '../../../utils/classNames';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

export function Button({
  children,
  className,
  fullWidth,
  variant = 'primary',
  ...props
}: PropsWithChildren<ButtonProps>) {
  const variantClasses = {
    primary:
      'bg-[linear-gradient(135deg,#6d7cff_0%,#8a6bff_100%)] text-white shadow-[0_12px_30px_rgba(109,124,255,0.25)]',
    secondary: 'bg-white/8 text-[var(--text-primary)]',
    ghost: 'bg-transparent text-[var(--text-secondary)] shadow-none',
  } satisfies Record<ButtonVariant, string>;

  return (
    <button
      className={classNames(
        'cursor-pointer rounded-2xl border-0 px-5 py-4 font-inherit text-base font-bold transition-transform transition-colors duration-200 ease-out hover:-translate-y-px active:translate-y-0',
        variantClasses[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
