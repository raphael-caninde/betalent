import * as PrimitiveCheckbox from '@radix-ui/react-checkbox'
import { cn } from '@/shared/lib/classnames'
import { Check, Indeterminate } from './icons'

interface CheckboxProps extends PrimitiveCheckbox.CheckboxProps {
  label: string
  id: string
  containerClass?: string
  checkboxClass?: string
  labelClass?: string
}

export default function Checkbox({
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  label,
  id,
  containerClass,
  checkboxClass,
  labelClass,
}: CheckboxProps) {
  return (
    <div className={cn('flex items-center gap-2', containerClass)}>
      <PrimitiveCheckbox.Root
        disabled={disabled}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        className={cn(
          'flex h-6 w-6 appearance-none items-center justify-center rounded-[4px] border border-details-outline border-solid bg-white outline-none data-[state=checked]:border-none data-[state=checked]:bg-primary-800 data-[state=indeterminate]:bg-primary-800',
          disabled && 'cursor-not-allowed',
          checkboxClass,
        )}
        id={id}
      >
        <PrimitiveCheckbox.Indicator>
          {checked === 'indeterminate' ? <Indeterminate /> : <Check />}
        </PrimitiveCheckbox.Indicator>
      </PrimitiveCheckbox.Root>
      <label className={cn('font-medium text-sm text-text-lighter', labelClass)} htmlFor={id}>
        {label}
      </label>
    </div>
  )
}
