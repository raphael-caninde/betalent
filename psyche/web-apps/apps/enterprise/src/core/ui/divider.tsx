import React from 'react';
import { cx } from 'ui/lib/tailwind-utils.ts';

type DividerProps = React.ComponentPropsWithoutRef<'div'>;

const Divider = React.forwardRef<HTMLDivElement, DividerProps>(
	({ className, ...props }, forwardedRef) => (
		<div
			ref={forwardedRef}
			{...props}
			className={cx('h-0.5 w-full rounded-[10px]', 'bg-neutral-700', className)}
		/>
	),
);

Divider.displayName = 'Divider';

export { Divider };
