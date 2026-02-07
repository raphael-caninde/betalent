import * as LabelPrimitives from '@radix-ui/react-label';
import type React from 'react';
import { cx } from '../../lib/tailwind-utils';

export interface LabelProps
	extends React.ComponentPropsWithoutRef<typeof LabelPrimitives.Root> {
	disabled?: boolean;
	ref?: React.Ref<HTMLLabelElement>;
}

export function Label({ className, disabled, ref, ...props }: LabelProps) {
	return (
		<LabelPrimitives.Root
			ref={ref}
			className={cx(
				'text-body-caption leading-none',
				'text-neutral-100',
				{
					'text-neutral-500': disabled,
				},
				className,
			)}
			aria-disabled={disabled}
			{...props}
		/>
	);
}
