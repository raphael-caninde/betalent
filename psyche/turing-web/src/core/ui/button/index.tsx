import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { Slot } from '@radix-ui/react-slot';
import { RiLoader2Fill } from '@remixicon/react';
import type React from 'react';
import type { VariantProps } from 'tailwind-variants';
import { buttonVariants } from './button-variants';

export interface ButtonProps
  extends React.ComponentPropsWithoutRef<'button'>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  loadingText?: string;
  ref?: React.Ref<HTMLButtonElement>;
  icon?: React.ReactNode;
}

export function Button({
  asChild,
  isLoading = false,
  loadingText,
  className,
  disabled,
  variant,
  children,
  ref,
  icon,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot : 'button';

  return (
    <Component
      ref={ref}
      className={cx(buttonVariants({ variant }), className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="pointer-events-none flex shrink-0 items-center justify-center gap-1.5">
          <RiLoader2Fill
            className="size-4 shrink-0 animate-spin"
            aria-hidden="true"
          />
          <span className="sr-only">
            {loadingText ? loadingText : 'Loading'}
          </span>
          {loadingText ? loadingText : children}
        </span>
      ) : (
        <span className="flex items-center justify-center gap-2">
          {icon && <span>{icon}</span>}
          {children}
        </span>
      )}
    </Component>
  );
}
