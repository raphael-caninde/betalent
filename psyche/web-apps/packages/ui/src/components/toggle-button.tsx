import * as Toggle from '@radix-ui/react-toggle';
import { cx } from 'ui/lib/tailwind-utils.js';

interface ToggleButtonProps {
	className?: string;
	onChange: (state: boolean) => void;
	isEnabled: boolean;
}

export function ToggleButton({
	className,
	onChange,
	isEnabled,
}: ToggleButtonProps) {
	return (
		<div>
			<Toggle.Root
				pressed={isEnabled}
				onPressedChange={onChange}
				className={cx(
					'relative flex h-3.5 w-6 flex-shrink-0 items-center rounded-full transition-colors',
					'cursor-pointer outline-none',
					{
						'border border-secondary-light bg-secondary-main': isEnabled,
						'border border-neutral-200 bg-secondary-light': !isEnabled,
					},
					className,
				)}
			>
				<span
					className={cx(
						'absolute size-3 rounded-full bg-light-primary transition-all',
						{
							'bg-neutral-400': !isEnabled,
						},
						{
							'right-0': isEnabled,
							'left-0': !isEnabled,
						},
					)}
				/>
			</Toggle.Root>
		</div>
	);
}
