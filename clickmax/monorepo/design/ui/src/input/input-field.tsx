import { forwardRef, type InputHTMLAttributes } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'
import { cn } from '../cn'
import { ErrorField } from '../error-field'
import type { ExcludeNull } from '../types'

const styles = tv({
  base: 'cm-input',
  variants: {
    size: {
      small: 'cm-input-small',
      medium: 'cm-input-medium',
    },
    colorScheme: {
      primary: 'cm-input-solid-primary',
    },
    error: {
      true: 'cm-input-error',
      false: '',
    },
    disabled: {
      true: 'cm-input-disabled',
      false: '',
    },
  },
  compoundVariants: [{ colorScheme: 'primary', class: 'cm-input' }],
  defaultVariants: {
    colorScheme: 'primary',
    size: 'medium',
    error: false,
  },
})

const simpleInput = tv({
  base: 'w-full border rounded-lg px-3 py-2 text-sm text-neutral-900 placeholder:text-[#989EA4] focus:outline-none focus:ring-1 transition-colors',
  variants: {
    error: {
      true: 'border-red-500 focus:border-red-500',
      false: 'border-[#DEE0E2] focus:ring-slate-700',
    },
  },
  defaultVariants: {
    error: false,
  },
})

type InputVariantProps = ExcludeNull<VariantProps<typeof styles>>

interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>,
    InputVariantProps {
  error?: boolean
  textError?: string
  version?: 'default' | 'simple'
}

/**
 * This is the base input component that can be applied adaptably to the most varied cases
 */
export const InputField = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className: externalClassName,
      colorScheme,
      size,
      error,
      disabled,
      textError,
      name,
      version = 'default',
      ...props
    },
    ref,
  ) => {
    const styleClass =
      version === 'simple' ? simpleInput({ error }) : styles({ colorScheme, size, error, disabled })

    return (
      <>
        <input
          ref={ref}
          name={name}
          aria-describedby={`${name}-error`}
          aria-invalid={error || disabled}
          // className={cn(styles({ colorScheme, size, error, disabled }), externalClassName)}
          className={cn(styleClass, externalClassName)}
          disabled={disabled}
          data-cm-component="input-field"
          {...props}
        />
        {textError && <ErrorField id={`${name}-error`}>{textError}</ErrorField>}
      </>
    )
  },
)
