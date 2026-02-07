import clsx, { type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cx(...args: ClassValue[]) {
	return twMerge(clsx(...args));
}

export const focusRing = [
	'outline outline-offset-2 outline-0 focus-visible:outline-2',
	'outline-primary-main',
];

export const hasErrorInput = [
	'not-focus:ring-1',
	'not-focus:border-warning-main',
	'not-focus:ring-warning-main',
];

export const focusInput = ['focus:ring-1', 'focus:ring-primary-light'];
