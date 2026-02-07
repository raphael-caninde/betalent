import * as Checkbox from '@radix-ui/react-checkbox'
import type { VariantProps } from 'tailwind-variants'
import { tv } from 'tailwind-variants'
import { cn } from '../lib/classnames.js'
import { Check, CloseModal } from './icons.jsx'

const variants = tv({
  base: 'rounded-[122px] border bg-[#00000005] px-4 py-2 font-inter text-[10px] font-normal leading-[150%] text-neutral-base',
  variants: {
    selected: {
      true: 'border-[#00000014]',
      false: 'border-[#00000014]',
    },
    clickable: {
      true: 'cursor-pointer border-2',
      false: 'cursor-default',
    },
  },
})

interface FunnelTagProps
  extends React.ComponentPropsWithoutRef<'p'>,
    VariantProps<typeof variants> {}

export function FunnelTag({ children, className, onClick, selected, ...props }: FunnelTagProps) {
  return (
    <p
      {...props}
      className={variants({
        className: cn(className, 'flex max-w-[100px] items-center gap-1 truncate'),
        selected,
        clickable: !!onClick,
      })}
      onClick={onClick}
      role={onClick ? 'option' : undefined}
      aria-checked={onClick ? selected : undefined}
    >
      {children}

      <CloseModal className="text-neutral-base" width={8} height={8} />
    </p>
  )
}

interface FunnelTagItemProps
  extends React.ComponentPropsWithoutRef<'button'>,
    VariantProps<typeof variants> {}

export function FunnelTagItem({
  children,
  className,
  onClick,
  selected,
  ...props
}: FunnelTagItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      {...props}
      className={cn('flex items-center gap-2 rounded-xl border border-[#0000000a] px-4 py-3', {
        'border-[#00000052]': selected,
      })}
    >
      <Checkbox.Root checked={selected}>
        <div className="h-5 w-5 cursor-pointer rounded-md border border-[#0000000a] bg-white">
          <Checkbox.Indicator className="relative flex h-full w-full items-center justify-center rounded-md after:h-full after:w-full after:rounded-md after:bg-black-base">
            {selected && <Check className="absolute stroke-white" />}
          </Checkbox.Indicator>
        </div>
      </Checkbox.Root>
      <p className="font-inter font-normal text-[#3A3D41] text-sm leading-[150%]">{children}</p>
    </button>
  )
}
