import { cx, focusRing } from '@/core/lib/tailwind/tailwind-utils';
import { RiEyeLine, RiEyeOffLine, RiSearchLine } from '@remixicon/react';
import React from 'react';
import type { VariantProps } from 'tailwind-variants';
import { inputStyles } from './input-styles';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputStyles> {
  id?: string;
  inputClassName?: string;
  ref?: React.Ref<HTMLInputElement>;
  hasError?: boolean;
  enableStepper?: boolean;
  enablePlaceholderAnimation?: boolean;
  icon?: React.ReactNode;
  placeholder?: string;
  iconPosition?: 'left' | 'right';
  disableFloatingLabel?: boolean;
  enabledSimplePlaceholder?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      className,
      inputClassName,
      hasError,
      enableStepper = true,
      enablePlaceholderAnimation = true,
      type,
      icon,
      placeholder,
      onBlur,
      onChange,
      iconPosition = 'left',
      disableFloatingLabel = false,
      enabledSimplePlaceholder,
      ...props
    },
    ref,
  ) => {
    const [typeState, setTypeState] = React.useState(type);
    const [isFocused, setIsFocused] = React.useState(false);
    const [hasValue, setHasValue] = React.useState(false);

    const isPassword = type === 'password';
    const isSearch = type === 'search';

    return (
      <div className={cx('relative w-full', className)}>
        {placeholder &&
          (!hasValue || isFocused) &&
          !enabledSimplePlaceholder && (
            <label
              htmlFor={id}
              className={cx(
                'bg pointer-events-none absolute left-3 z-10 text-body-caption transition-all duration-300',
                {
                  'left-10': icon && iconPosition === 'left' && !isFocused,
                  'left-8': isSearch && !isFocused,
                },
                {
                  hidden: disableFloatingLabel && (hasValue || isFocused),
                  'top-1 px-1 text-body-caption text-neutral-0':
                    !disableFloatingLabel && (isFocused || hasValue),
                  'text-neutral-400': !isFocused && !hasValue,
                  '-translate-y-1/2 top-1/2': !isFocused && !hasValue,
                },
              )}
            >
              {placeholder}
            </label>
          )}

        {icon && iconPosition === 'right' && (
          <div
            className={cx(
              '-translate-y-1/2 absolute top-1/2 right-4 z-10 text-muted-foreground',
            )}
          >
            {icon}
          </div>
        )}

        {!isFocused && icon && iconPosition === 'left' && (
          <div
            className={cx(
              '-translate-y-1/2 absolute top-1/2 left-3 z-10 text-muted-foreground',
            )}
          >
            {icon}
          </div>
        )}

        <input
          id={id}
          ref={ref}
          type={isPassword ? typeState : type}
          className={cx(
            inputStyles({ hasError, enableStepper }),
            {
              'pl-10': icon && !isFocused,
              'pl-3': icon && !isFocused && iconPosition === 'right',
              'pr-11': icon && iconPosition === 'right',
              'pr-10': isPassword,
              // 'pt-6 pl-4': isFocused,
              'pl-8': isSearch && !isFocused,
              'focus:ring-0': disableFloatingLabel,
            },
            'transition-all duration-300',
            inputClassName,
          )}
          onFocus={() => {
            if (enablePlaceholderAnimation) {
              setIsFocused(true);
            }
          }}
          onBlur={(e) => {
            if (onBlur) {
              onBlur(e);
            }
            setIsFocused(false);
            setHasValue(!!e.target.value);
          }}
          onChange={(e) => {
            if (onChange) {
              onChange(e);
            }
            setHasValue(!!e.target.value);
          }}
          onAnimationStart={(e) => {
            if (e.animationName === 'onAutoFillStart') {
              setHasValue(true);
            }
          }}
          placeholder={enabledSimplePlaceholder ? placeholder : undefined}
          {...props}
        />
        {isSearch && !isFocused && (
          <div
            className={cx(
              'pointer-events-none absolute bottom-0 left-2 flex h-full items-center justify-center',
              'text-gray-600',
            )}
          >
            <RiSearchLine
              className="size-[1.125rem] shrink-0"
              aria-hidden="true"
            />
          </div>
        )}
        {isPassword && (
          <div
            className={cx(
              'absolute right-0 bottom-0 flex h-full items-center justify-center px-3',
            )}
          >
            <button
              aria-label="Change password visibility"
              className={cx(
                'h-fit w-fit cursor-pointer rounded-sm outline-none transition-all',
                'text-gray-600',
                'hover:text-gray-500',
                focusRing,
              )}
              type="button"
              onClick={() => {
                setTypeState(typeState === 'password' ? 'text' : 'password');
              }}
            >
              <span className="sr-only">
                {typeState === 'password' ? 'Show password' : 'Hide password'}
              </span>
              {typeState === 'password' ? (
                <RiEyeLine
                  aria-hidden="true"
                  className={cx('size-5 shrink-0 text-neutral-400', {
                    'text-danger-main': hasError,
                  })}
                />
              ) : (
                <RiEyeOffLine
                  aria-hidden="true"
                  className={cx('size-5 shrink-0 text-neutral-400', {
                    'text-danger-main': hasError,
                  })}
                />
              )}
            </button>
          </div>
        )}
      </div>
    );
  },
);
