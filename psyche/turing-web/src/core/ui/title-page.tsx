import type React from 'react';
import { cx } from '../lib/tailwind/tailwind-utils';

export function TitlePage({ className, ...props }: React.ComponentProps<'h2'>) {
  return (
    <h2
      className={cx(
        'mb-2 font-jakarta font-semibold text-3xl text-neutral-100 leading-[124%]',
        className,
      )}
      {...props}
    />
  );
}
