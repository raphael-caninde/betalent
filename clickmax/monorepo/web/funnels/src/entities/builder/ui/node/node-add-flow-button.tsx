import type { VariantProps } from 'tailwind-variants'
import { tv } from 'tailwind-variants'
import { cn } from '@/shared/lib/classnames'
import { AddFlow } from '@/shared/ui/icons'

const variants = tv({
  base: 'flex-center flex-center absolute h-[40px] w-[40px] cursor-pointer rounded-lg border-r border-b border-t border-[#ffffffb8] bg-white shadow-switch',
  variants: {
    position: {
      top: 'absolute top-2 right-2 z-100',
      right: '-right-9 bottom-[2%] -translate-y-1/2 z-[-1]',
      bottom: '-bottom-16 left-1/4 translate-x-1/2',
    },
  },
  defaultVariants: {
    position: 'right',
  },
})

interface NodeAddFlowButtonProps extends VariantProps<typeof variants> {
  onClick: () => void
  className?: string
}

export function NodeAddFlowButton({ position, onClick, className }: NodeAddFlowButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        variants({
          position,
          className:
            'nodrag -translate-x-4 opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100',
        }),
        className,
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-white/24 to-transparent" />
      <AddFlow className="text-neutral-dark" />
    </button>
  )
}
