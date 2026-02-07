import { forwardRef, type TextareaHTMLAttributes, useState } from 'react'
import type { VariantProps } from 'tailwind-variants'
import { tv } from 'tailwind-variants'
import { cn } from '../cn'
import { ErrorField } from '../error-field'
import type { ExcludeNull } from '../types'

const styles = tv({
  base: 'cm-text-area',
  variants: {
    size: {
      small: 'cm-text-area-small',
      medium: 'cm-text-area-medium',
    },
    colorScheme: {
      primary: 'cm-text-area-solid-primary',
    },
    error: {
      true: 'cm-text-area-error',
      false: '',
    },
    disabled: {
      true: 'cm-text-area-disabled',
      false: '',
    },
  },
  compoundVariants: [{ colorScheme: 'primary', class: 'cm-text-area' }],
  defaultVariants: {
    colorScheme: 'primary',
    size: 'medium',
    error: false,
  },
})

const fieldStyles = tv({
  base: 'cm-text-area-field',
  variants: {
    size: {
      small: 'cm-text-area-field-small',
      medium: 'cm-text-area-field-medium',
    },
    disabled: {
      true: 'cm-text-area-disabled',
      false: '',
    },
  },
})

type TextAreaVariantProps = ExcludeNull<VariantProps<typeof styles>>

export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'>,
    TextAreaVariantProps {
  error?: boolean
  textError?: string
  maxLength?: number
  onValueChange?: (e: string) => void
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      className: externalClassName,
      colorScheme,
      error,
      disabled,
      textError,
      name,
      size,
      maxLength,
      onValueChange,
      ...props
    },
    ref,
  ) => {
    const [count, setCount] = useState('')

    return (
      <>
        <div
          data-cm-component="text-area"
          className={cn(styles({ colorScheme, error, disabled, size }), externalClassName)}
        >
          <textarea
            ref={ref}
            name={name}
            aria-describedby={`${name}-error`}
            aria-invalid={error || disabled}
            disabled={disabled}
            className={cn(fieldStyles({ disabled, size }))}
            data-cm-component="text-area-field"
            onChange={(e) => {
              setCount(e.target.value)
              onValueChange?.(e.target.value)
            }}
            maxLength={maxLength}
            {...props}
          />
          {maxLength && (
            <div
              // role="region"
              aria-live="assertive"
              data-cm-component="text-area-count"
              className="cm-text-area-count"
            >
              {`${count.length || '00'}/${maxLength}`}
            </div>
          )}
        </div>
        {textError && <ErrorField id={`${name}-error`}>{textError}</ErrorField>}
      </>
    )
  },
)
