import type { VariantProps } from 'tailwind-variants'
import { tv } from 'tailwind-variants'
import { Plus } from '@/shared/ui/icons'

const variants = tv({
  base: 'flex-center flex-center absolute h-[40px] w-[40px] cursor-pointer rounded-full border border-[#ffffffb8] bg-white shadow-switch',
  variants: {
    position: {
      right: '-right-16 top-1/2 -translate-y-1/2',
      bottom: '-bottom-16 right-1/2 translate-x-1/2',
    },
  },
  defaultVariants: {
    position: 'right',
  },
})

interface NodeAddButtonProps extends VariantProps<typeof variants> {
  onClick: () => void
}

export function NodeAddButton({ position, onClick }: NodeAddButtonProps) {
  return (
    <button type="button" onClick={onClick} className={variants({ position, className: 'nodrag' })}>
      <div className="absolute inset-0 bg-gradient-to-b from-white/24 to-transparent" />
      <Plus className="text-neutral-ultra-dark" />
    </button>
  )
}
