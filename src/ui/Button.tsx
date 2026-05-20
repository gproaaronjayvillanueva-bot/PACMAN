import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'ghost' | 'danger';
}

export function Button({ children, className = '', variant = 'primary', ...props }: Props) {
  const styles = {
    primary: 'border-yellow-300 bg-yellow-300 text-slate-950 shadow-gold hover:bg-yellow-200',
    ghost: 'border-cyan-300/50 bg-cyan-300/10 text-cyan-50 hover:bg-cyan-300/20',
    danger: 'border-rose-400 bg-rose-500/20 text-rose-50 hover:bg-rose-500/30'
  };
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-5 py-2.5 font-bold uppercase tracking-normal transition focus:outline-none focus:ring-2 focus:ring-yellow-200 disabled:cursor-not-allowed disabled:opacity-45 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
