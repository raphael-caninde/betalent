'use client'

import { cn } from '@/utils/classnames'
import { Icons } from '..'
import { manrope } from '@/styles/fonts'

export default function ErrorText ({ children }) {
  return (
    <p
      data-cy="error-text"
      className={cn(
        'flex gap-1 items-center mt-2 text-xs text-error-max font-semibold',
        manrope.className
      )}
      id="email-error"
    >
      <Icons.ExclamationCircle className="stroke-error-max min-w-[16px] min-h-[16px]" /> {children}
    </p>
  )
}
