import { cx } from '@/core/lib/tailwind/tailwind-utils';
import React from 'react';

type DividerProps = React.ComponentPropsWithoutRef<'div'>;

const Divider = React.forwardRef<HTMLDivElement, DividerProps>(
  ({ className, ...props }, forwardedRef) => (
    <div
      ref={forwardedRef}
      {...props}
      className={cx(
        'h-0.5 w-full rounded-[10px]',
        'bg-neutral-100/5',
        className,
      )}
    />
  ),
);

Divider.displayName = 'Divider';

export { Divider };
