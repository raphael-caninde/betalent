import { forwardRef } from 'react'
import type { FieldValues } from 'react-hook-form'
import InputMask, { type Props as InputMaskProps, type ReactInputMask } from 'react-input-mask'
import { cn } from '@/shared/lib/classnames'

type InputProps = InputMaskProps & {
  label?: string
  mask: string
  error?: FieldValues
}

const MaskInput = forwardRef<ReactInputMask, InputProps>(({ mask, error, ...props }, ref) => {
  return (
    <div className="flex w-full flex-col gap-3">
      {props.label && (
        <label
          htmlFor={props.id}
          className="h-[10px] font-inter font-medium text-[#2D2D2D] text-sm leading-[16.8px]"
        >
          {props.label}
        </label>
      )}
      <InputMask
        ref={ref}
        mask={mask}
        className={cn(
          'h-[40px] w-full rounded-[6px] border border-[#E4E4E7] bg-[#FFF] px-3 py-1 placeholder:text-[#B7C2D2] focus:outline-none focus:ring-2 focus:ring-blue-500',
          'font-inter font-medium text-sm shadow-sm',
        )}
        {...props}
      />
      {error && (
        <p className="font-inter font-medium text-red-800 text-sm leading-[150%]">
          {error.message ? error.message : 'Campo obrigatório'}
        </p>
      )}
    </div>
  )
})

MaskInput.displayName = 'MaskInput'

export default MaskInput
