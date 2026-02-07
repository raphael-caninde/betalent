import { cloneElement, forwardRef, type JSX } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'
import { cn } from '../cn'
import { Spinner } from '../spinner'
import type { ExcludeNull } from '../types'

const _internals = {
  'data-cm-component': 'button',
}

const styles = tv({
  base: 'cm-btn',
  variants: {
    variant: {
      solid: '',
      outlined: 'cm-btn-outlined',
      ghost: 'cm-btn-ghost',
    },
    size: {
      small: 'cm-btn-small',
      large: 'cm-btn-large',
    },
    colorScheme: {
      primary: '',
      red: 'cm-btn-red',
      blue: 'cm-btn-blue',
      black: 'cm-btn-black',
    },
    disabled: {
      true: 'cm-btn-disabled',
      false: '',
    },
  },
  compoundVariants: [{ variant: 'solid', colorScheme: 'primary', class: 'cm-btn-solid-primary' }],
  defaultVariants: {
    colorScheme: 'primary',
    size: 'small',
    variant: 'solid',
    disabled: false,
  },
})

export type ButtonVariantProps = ExcludeNull<VariantProps<typeof styles>>

export interface DefaultButtonProps
  extends ButtonVariantProps,
    React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * When this flag is true the `children` prop will receive a {@link React.JSX.Element} which will be rendered in place of the button and it will receive the receive the classes of the button to apply the tailwind styles
   */
  asChild?: false
  isLoading?: boolean
}

export type AsChildButtonProps = {
  /**
   * From now on the `children` prop will receive a {@link React.JSX.Element} which will be rendered in place of the button and it will receive the receive the classes of the button to apply the tailwind styles
   */
  asChild?: true
  children: JSX.Element
  className?: string
  isLoading?: boolean
  disabled?: boolean
} & ButtonVariantProps

export type ButtonProps = DefaultButtonProps | AsChildButtonProps

/**
 *  _represents the `span` tag_
 *
 * If you want apply button style on another component, use the tailwind classes or set `asChild` property to true
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className: externalClassName,
      children,
      colorScheme,
      size,
      variant,
      asChild,
      isLoading,
      disabled,
      ...props
    },
    ref,
  ) => {
    const Children = asChild ? (
      cloneElement(children, {
        className: cn(
          styles({ disabled, variant, colorScheme, size }),
          externalClassName,

          children.props?.className,
        ),
        ..._internals,
      })
    ) : (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(styles({ disabled, variant, colorScheme, size }), externalClassName)}
        {...props}
        {..._internals}
      >
        {isLoading ? <Spinner /> : children}
      </button>
    )

    return Children
  },
)
