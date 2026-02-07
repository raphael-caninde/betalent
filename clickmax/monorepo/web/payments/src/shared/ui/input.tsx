import { forwardRef, type InputHTMLAttributes } from 'react'
import type { FieldValues } from 'react-hook-form'
import { cn } from '@/shared/lib/classnames'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: FieldValues
}

const Input = forwardRef<HTMLInputElement, InputProps>(({ error, ...props }, ref) => {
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
      <input
        ref={ref}
        className={cn(
          'h-[40px] w-full rounded-[6px] border border-[#E4E4E7] bg-[#FFF] px-3 py-1 shadow-sm placeholder:text-[#B7C2D2] focus:outline-none focus:ring-2 focus:ring-blue-500',
          'font-inter font-normal text-sm disabled:bg-gray-100',
        )}
        {...props}
      />
      {error && (
        <p className="font-inter font-medium text-red-800 text-sm">
          {error.message ? error.message : 'Campo obrigatório'}
        </p>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export default Input
