import type { VariantProps } from 'tailwind-variants'
import { tv } from 'tailwind-variants'
import { cn } from '@/shared/lib/classnames'
import { AddTraffic } from '@/shared/ui/icons'

const variants = tv({
  base: 'flex-center flex-center absolute h-[40px] w-[40px] cursor-pointer rounded-lg border-l border-t border-b border-[#ffffffb8] bg-white shadow-switch',
  variants: {
    position: {
      top: 'absolute top-2 right-16 z-20',
      right: '-left-9 bottom-[73%] -translate-y-1/2',
      bottom: '-top-4 left-1/2 translate-x-1/2',
    },
  },
  defaultVariants: {
    position: 'right',
  },
})

interface NodeAddTrafficButtonProps extends VariantProps<typeof variants> {
  onClick: () => void
  className?: string
}

export function NodeAddTrafficButton({ position, onClick, className }: NodeAddTrafficButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        variants({
          position,
          className:
            'nodrag translate-x-4 opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100',
        }),
        className,
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-white/24 to-transparent" />
      <AddTraffic className="text-neutral-dark" />
    </button>
  )
}
