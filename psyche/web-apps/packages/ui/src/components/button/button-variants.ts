import { tv } from 'tailwind-variants';
import { focusRing } from '../../lib/tailwind-utils';

export const buttonVariants = tv({
	base: [
		'relative inline-flex items-center justify-center whitespace-nowrap rounded-2xl border px-3 py-3 text-center text-subtitle-sm shadow-sm transition-all duration-100 ease-in-out cursor-pointer',
		'disabled:pointer-events-none disabled:shadow-none',
		focusRing,
	],
	variants: {
		variant: {
			primary: [
				'border-transparent',
				'!text-neutral-900',
				'bg-primary-main',
				'hover:bg-primary-light',
				'active:bg-primary-dark',
				'disabled:bg-neutral-700 disabled:text-neutral-400',
			],
			secondary: [
				'border-neutral-700',
				'text-neutral-100',
				'bg-neutral-800',
				'hover:bg-neutral-800/60',
				'disabled:text-neutral-400 disabled:bg-neutral-900',
			],
			chat: ['rounded-full p-2', 'text-neutral-100 border-none'],
			light: [
				'shadow-none',
				'border-transparent',
				'text-neutral-100',
				'bg-neutral-900',
				'hover:bg-neutral-800/80',
				'disabled:bg-neutral-800 disabled:text-neutral-400',
			],
			ghost: [
				'shadow-none',
				'border-transparent',
				'text-neutral-200',
				'bg-transparent hover:bg-neutral-800/80',
				'disabled:text-neutral-400',
			],
			destructive: [
				'text-neutral-100',
				'border-transparent',
				'bg-danger-dark',
				'hover:bg-danger-main',
				'disabled:bg-danger-light disabled:text-neutral-900',
			],
		},
	},
	defaultVariants: {
		variant: 'primary',
	},
});
