import type React from 'react';
import { cx } from '../lib/tailwind/tailwind-utils';

export function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: <explanation>
    <label
      className={cx(
        'text-left font-jakarta font-normal text-sm leading-6',
        className,
      )}
      {...props}
    />
  );
}
