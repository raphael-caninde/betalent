import { cx } from '@/core/lib/tailwind/tailwind-utils';
import type React from 'react';

export function Card({
  className,
  children,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      className={cx(
        'min-h-10 min-w-10 gap-8 rounded-2xl border border-neutral-500 bg-linear-to-bl from-neutral-600 to-neutral-900 p-8',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className, ...props }: React.ComponentProps<'h3'>) {
  return (
    <h3
      className={cx('font-jakarta font-semibold text-2xl', className)}
      {...props}
    />
  );
}
