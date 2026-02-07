'use client'

import { cn } from '@/utils/classnames'
import { Icons } from '..'

export default function InfoText ({ children }) {
  return (
    <p className={cn('flex gap-1 items-center mt-2 text-xs text-subtitle font-semibold')}>
      <Icons.ExclamationCircle className="stroke-subtitle min-w-[16px] min-h-[16px]" /> {children}
    </p>
  )
}
