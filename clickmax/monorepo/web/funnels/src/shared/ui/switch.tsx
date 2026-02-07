import * as SwitchPrimitive from '@radix-ui/react-switch'
import { tv } from 'tailwind-variants'
import { CheckSwitch } from './icons.jsx'

interface SwitchProps {
  id?: string
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
  size?: 'default' | 'small'
}

const switchVariant = tv({
  slots: {
    root: 'data-[state=checked]:border-[rgba(255, 255, 255, 0.24)] relative h-[22px] w-[40px] cursor-default rounded-full border  border-[rgba(255,255,255,0.24)] bg-[linear-gradient(0deg,rgba(0,0,0,0.02)_0%,rgba(0,0,0,0.02)_100%),linear-gradient(180deg,#F4F5F5_0%,#FAFAFA_100%)] shadow-[0px_1px_1px_0px_rgba(0,0,0,0.04),0px_0px_0px_1px_rgba(0,0,0,0.02)] transition-colors duration-100 data-[state=checked]:bg-[linear-gradient(0deg,#1F2123,#1F2123)] data-[state=checked]:shadow-switch',
    thumb: `
        outline-[rgba(255, 255, 255, 0.72)] data-[state=checked]:outline-none' flex h-[16px] w-[16px] translate-x-0.5 items-center justify-center rounded-full bg-[#FAFAFA] text-transparent outline outline-1 transition-transform duration-100 will-change-transform data-[state=checked]:translate-x-[19px] data-[state=checked]:text-black-base`,
    svg: 'h-[12px] w-[12px]',
  },
  variants: {
    size: {
      default: '',
      small: {
        root: 'h-[16px] w-[32px]',
        thumb: 'h-[12px] w-[12px] data-[state=checked]:translate-x-[16px]',
        svg: 'h-[8px] w-[8px]',
      },
    },
  },
})

export function Switch({ id, checked, onChange, className, size = 'default' }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      id={id}
      className={switchVariant({ size, className }).root()}
      checked={checked}
      onCheckedChange={onChange}
    >
      <SwitchPrimitive.Thumb asChild>
        <div className={switchVariant({ size }).thumb()}>
          <CheckSwitch className={switchVariant({ size }).svg()} />
        </div>
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )
}
