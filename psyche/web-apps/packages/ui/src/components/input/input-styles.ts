import { tv } from 'tailwind-variants';
import { focusInput, hasErrorInput } from '../../lib/tailwind-utils';
import { cx } from '../../lib/tailwind-utils';

export const inputStyles = tv({
	base: [
		'relative block w-full appearance-none rounded-2xl border px-2.5 py-3.5 shadow-sm outline-none transition sm:text-body-caption',
		'border-neutral-700',
		'text-neutral-100',
		'bg-neutral-800 ',
		'disabled:border-neutral-600 disabled:bg-neutral-700 disabled:text-neutral-400',
		[
			'file:-my-2 file:-ml-2.5 file:cursor-pointer file:rounded-l-[5px] file:rounded-r-none file:border-0 file:px-3 file:py-2 file:outline-none focus:outline-none disabled:pointer-events-none file:disabled:pointer-events-none',
			'file:border-solid file:text-neutral-400 file:border-neutral-800 file:bg-neutral-900 hover:file:bg-neutral-900/20 disabled:file:border-neutral-600',
			'file:[border-inline-end-width:1px] file:[margin-inline-end:0.75rem]',
			'disabled:file:text-neutral-400 disabled:file:bg-neutral-800',
		],
		focusInput,
		// "aria-[invalid=true]:ring-red-400/20 aria-[invalid=true]:ring-2 aria-[invalid=true]:border-red-500 invalid:ring-2 invalid:ring-red-200 invalid:border-red-500",
		'[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden',
	],
	variants: {
		hasError: {
			true: hasErrorInput,
		},
		// number input
		enableStepper: {
			false:
				'[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
		},
	},
});

export const inputIconVariant = (hasError: boolean, className?: string) =>
	cx('size-5 text-neutral-400', hasError && 'text-warning-main', className);
