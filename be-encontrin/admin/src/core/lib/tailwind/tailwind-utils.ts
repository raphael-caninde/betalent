import clsx, { type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cx(...args: ClassValue[]) {
  return twMerge(clsx(...args));
}

export const focusRing = [
  'outline outline-offset-2 outline-0 focus-visible:outline-2',
  'outline-neutral-200',
];

export const hasErrorInput = [
  'not-focus:ring-1',
  'not-focus:border-danger-main',
  'not-focus:ring-danger-main',
];

export const focusInput = ['focus:ring-1', 'focus:ring-neutral-200'];
