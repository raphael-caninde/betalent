'use client'

import * as Avatar from '@radix-ui/react-avatar'

import { cn } from '@/utils/classnames'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'

export default function AvatarComponent ({ src, fallback: externalFallback, className, fallbackClassName, delayMs }) {
  const { user } = useSnapshot(globalStore)
  const firsName = user.profile?.firstName
  const defaultFallback = firsName?.[0]
  const fallback = externalFallback || defaultFallback

  return (
    <Avatar.Root className={cn('avatar flex w-[100px] h-[100px] min-w-[100px] min-h-[100px] rounded-full overflow-hidden items-center justify-center bg-primary-800', className)}>
      <Avatar.Image className='h-full w-full' src={src} alt="Avatar" />
      <Avatar.Fallback delayMs={delayMs} className={cn('flex text-white text-lg font-bold h-full w-full justify-center items-center object-cover', fallbackClassName)}>{fallback}</Avatar.Fallback>
    </Avatar.Root>
  )
}
