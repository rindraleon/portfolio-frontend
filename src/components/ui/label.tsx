import type { LabelHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Label({ className, htmlFor, ...props }: Readonly<LabelHTMLAttributes<HTMLLabelElement> & { htmlFor: string }>) {
  return <label htmlFor={htmlFor} className={cn('text-xs font-semibold text-zinc-300', className)} {...props} />;
}
