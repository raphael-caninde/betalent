import * as Avatar from '@radix-ui/react-avatar'
import { cn } from '@/shared/lib/classnames'

type AvatarComponentProps = {
  src: string
  fallback: string
  className?: string
  fallbackClassName?: string
  avatarClassName?: string
  delayMs?: number
}

export default function AvatarComponent({
  src,
  fallback: externalFallback,
  className,
  fallbackClassName,
  delayMs,
  avatarClassName,
}: AvatarComponentProps) {
  return (
    <Avatar.Root
      className={cn(
        'avatar flex h-[100px] min-h-[100px] w-[100px] min-w-[100px] items-center justify-center overflow-hidden rounded-full bg-[#F4F5F5]',
        className,
      )}
    >
      <Avatar.Image className={cn('h-full w-full', avatarClassName)} src={src} alt="Avatar" />
      <Avatar.Fallback
        delayMs={delayMs}
        className={cn(
          'flex h-full w-full items-center justify-center object-cover font-bold text-lg text-slate-12',
          fallbackClassName,
        )}
      >
        {externalFallback}
      </Avatar.Fallback>
    </Avatar.Root>
  )
}
