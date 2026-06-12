import React from 'react';
import { cn } from '../../lib/utils';

export const Card = ({ children, className }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm", className)}>
    {children}
  </div>
);

export const CardHeader = ({ children, className }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-4 border-b border-zinc-100 dark:border-zinc-800", className)}>
    {children}
  </div>
);

export const CardTitle = ({ children, className }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("text-sm font-bold uppercase tracking-widest text-zinc-500", className)}>{children}</h3>
);

export const CardContent = ({ children, className }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-4", className)}>
    {children}
  </div>
);
