import { cn } from '../lib/classnames.js'

export const InputClassStyle = (classnames?: classNames.Argument) =>
  cn(
    'bg rounded-lg border border-soft bg-[#fefefe] px-4 py-[11px] font-inter text-sm text-neutral-ultra-dark shadow-none',
    classnames,
  )
