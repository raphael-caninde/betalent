import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/classnames'
import Icons from '../icons'

export default function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p
      data-cy="error-text"
      className={cn('mt-2 flex items-center gap-1 font-semibold text-error-max text-xs')}
      id="email-error"
    >
      <Icons.ExclamationCircle className="min-h-[16px] min-w-[16px] stroke-error-max" /> {children}
    </p>
  )
}
