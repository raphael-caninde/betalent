import React from 'react'
import { cn } from '@/shared/lib/classnames'

export const inputClassNames =
  /*tw*/ 'w-full rounded-2xl border border-gray-200 bg-white px-4 py-[11px] text-xs font-semibold leading-[16.8px] text-gray-500 placeholder:text-gray-500 font-manrope disabled:opacity-50 disabled:cursor-not-allowed'

export const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  (props, ref) => {
    return <input ref={ref} {...props} className={cn(inputClassNames, props.className)} />
  },
)

Input.displayName = 'Input'

export const TextArea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  (props, ref) => {
    return <textarea ref={ref} {...props} className={cn(inputClassNames, props.className)} />
  },
)

TextArea.displayName = 'Textarea'

export const FormInput = React.forwardRef<
  React.ComponentProps<typeof Input>['ref'],
  React.ComponentProps<typeof Input> & {
    error?: string
    containerClassName?: string
  }
>(({ containerClassName, error, ...props }, ref) => {
  return (
    <div className={cn('w-full', containerClassName)}>
      <Input
        ref={ref as React.Ref<HTMLInputElement>}
        {...props}
        className={cn(props.className, { 'border-red-800': !!error })}
      />
      {!!error && <span className="mt-2 font-semibold text-red-800 text-xs">{error}</span>}
      {props.maxLength && !error ? (
        <p className="mt-2 text-end font-semibold text-gray-500 text-xs">
          {props.value?.toLocaleString().length || 0}/{props.maxLength}
        </p>
      ) : null}
    </div>
  )
})

FormInput.displayName = 'FormInput'
