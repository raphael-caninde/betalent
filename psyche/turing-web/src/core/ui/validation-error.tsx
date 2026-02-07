import type React from 'react';
import { cx } from '../lib/tailwind/tailwind-utils';

export function ValidationError({
  className,
  ...props
}: React.ComponentProps<'span'>) {
  return (
    <span
      className={cx(
        'mb-2 pl-2 text-left font-jakarta font-normal text-danger-main text-xs leading-[100%] tracking-[0.4px]',
        className,
      )}
      {...props}
    />
  );
}
