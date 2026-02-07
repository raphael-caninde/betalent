import type { JSX, ReactElement, ReactNode } from 'react'
import { cloneElement, isValidElement } from 'react'
import { cn } from '../cn'
import { ErrorField } from '../error-field'

interface InputAdornmentWrapperProps {
  children: ReactNode
  leftAdornment?: JSX.Element
  rightAdornment?: JSX.Element
  className?: string
  error?: boolean
  disabled?: boolean
  textError?: string
  name?: string
}

export function InputAdornmentWrapper({
  leftAdornment,
  rightAdornment,
  children,
  error,
  disabled,
  textError,
  name,
  className,
}: InputAdornmentWrapperProps): JSX.Element {
  const cloneAdornment = (element: JSX.Element, side: 'left' | 'right'): JSX.Element => {
    return cloneElement(element, {
      side,
      'data-side': side,
    })
  }

  const updatedChildren = isValidElement(children)
    ? cloneElement(children as ReactElement, {
        className: cn(
          'cm-input-off-shadows border-none p-0 ring-0',
          (children.props as { className?: string }).className,
        ),
      })
    : children

  return (
    <>
      <div
        className={cn('cm-input-adornment-wrapper flex', className)}
        data-error={error}
        data-disabled={disabled}
        data-cm-component="input-adornment-wrapper"
      >
        {leftAdornment && cloneAdornment(leftAdornment, 'left')}
        {updatedChildren}
        {rightAdornment && cloneAdornment(rightAdornment, 'right')}
      </div>

      {textError && <ErrorField id={`${name}-error`}>{textError}</ErrorField>}
    </>
  )
}
