import React from 'react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', ...props }, ref) => {
    const variants = {
      primary: 'bg-orange-500 text-white hover:bg-orange-600',
      secondary: 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-700',
      ghost: 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
      destructive: 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-500'
    };

    return (
      <motion.button
        ref={ref}
        type={props.type || "button"}
        whileTap={{ scale: 0.95 }}
        className={cn(
          'flex items-center justify-center px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-widest transition-colors',
          variants[variant],
          className
        )}
        {...(props as any)}
      />
    );
  }
);
Button.displayName = 'Button';
