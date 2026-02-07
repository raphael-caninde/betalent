import { cx } from '@/core/lib/tailwind/tailwind-utils';
import * as ToastPrimitives from '@radix-ui/react-toast';
import {
  RiCheckboxCircleFill,
  RiCloseCircleFill,
  RiCloseLargeFill,
  RiErrorWarningFill,
  RiInformationFill,
  RiLoader2Fill,
} from '@remixicon/react';
import React from 'react';

const ToastProvider = ToastPrimitives.Provider;
ToastProvider.displayName = 'ToastProvider';

const ToastViewport = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, forwardedRef) => (
  <ToastPrimitives.Viewport
    ref={forwardedRef}
    className={cx(
      'fixed top-0 right-0 z-[9999] m-0 flex w-full max-w-[100vw] list-none flex-col gap-2 p-[var(--viewport-padding)] [--viewport-padding:_15px] sm:max-w-md sm:gap-4',
      className,
    )}
    {...props}
  />
));

ToastViewport.displayName = 'ToastViewport';

interface ActionProps {
  label: string;
  altText: string;
  onClick: () => void | Promise<void>;
}

interface ToastProps
  extends React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> {
  variant?: 'info' | 'success' | 'warning' | 'error' | 'loading';
  title?: string;
  description?: string;
  action?: ActionProps;
  disableDismiss?: boolean;
}

const Toast = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitives.Root>,
  ToastProps
>(
  (
    {
      className,
      variant,
      title,
      description,
      action,
      disableDismiss = false,
      ...props
    }: ToastProps,
    forwardedRef,
  ) => {
    let Icon: React.ReactNode;

    switch (variant) {
      case 'success':
        Icon = (
          <RiCheckboxCircleFill
            className="size-5 shrink-0 text-success-main"
            aria-hidden="true"
          />
        );
        break;
      case 'warning':
        Icon = (
          <RiErrorWarningFill
            className="size-5 shrink-0 text-warning-main"
            aria-hidden="true"
          />
        );
        break;
      case 'error':
        Icon = (
          <RiCloseCircleFill
            className="size-5 shrink-0 text-danger-main"
            aria-hidden="true"
          />
        );
        break;
      case 'loading':
        Icon = (
          <RiLoader2Fill
            className="size-5 shrink-0 animate-spin text-neutral-400"
            aria-hidden="true"
          />
        );
        break;
      default:
        Icon = (
          <RiInformationFill
            className="size-5 shrink-0 text-info-main"
            aria-hidden="true"
          />
        );
        break;
    }

    return (
      <ToastPrimitives.Root
        ref={forwardedRef}
        className={cx(
          'flex h-fit min-h-16 w-full overflow-hidden rounded-md border shadow-black/5 shadow-lg',
          'bg-neutral-800',
          'border-neutral-500',
          'data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none',
          'data-[state=open]:animate-slide-left-and-fade',
          'data-[state=closed]:animate-hide',
          className,
        )}
        {...props}
      >
        <div
          className={cx(
            // base
            'flex flex-1 items-start gap-3 p-4',
            // border
            !disableDismiss || action ? 'border-neutral-800 border-r' : '',
          )}
        >
          {Icon}
          <div className="flex flex-col gap-1">
            {title && (
              <ToastPrimitives.Title className="font-semibold text-body-caption text-neutral-0">
                {title}
              </ToastPrimitives.Title>
            )}
            {description && (
              <ToastPrimitives.Description className="text-body-caption text-neutral-200">
                {description}
              </ToastPrimitives.Description>
            )}
          </div>
        </div>
        <div className="flex flex-col">
          {action && (
            <>
              <ToastPrimitives.Action
                altText={action.altText}
                className={cx(
                  'flex flex-1 items-center justify-center px-6 font-semibold text-body-caption transition-colors',
                  'hover:bg-neutral-100 hover:dark:bg-neutral-900/30',
                  'text-neutral-800 dark:text-neutral-100',
                  'active:bg-neutral-100 active:dark:bg-neutral-800',
                  {
                    'text-danger-main': variant === 'error',
                  },
                )}
                onClick={(event) => {
                  event.preventDefault();
                  action.onClick();
                }}
                type="button"
              >
                {action.label}
              </ToastPrimitives.Action>
              <div className="h-px w-full bg-neutral-800" />
            </>
          )}
          {!disableDismiss && (
            <ToastPrimitives.Close
              className={cx(
                'flex flex-1 cursor-pointer items-center justify-center px-6 text-body-caption transition-colors',
                'text-neutral-300',
                'hover:bg-neutral-900/30',
                'active:bg-neutral-100',
                action ? 'h-1/2' : 'h-full',
              )}
              aria-label="Close"
            >
              <RiCloseLargeFill />
            </ToastPrimitives.Close>
          )}
        </div>
      </ToastPrimitives.Root>
    );
  },
);
Toast.displayName = 'Toast';

type ToastActionElement = ActionProps;

export {
  Toast,
  ToastProvider,
  ToastViewport,
  type ToastActionElement,
  type ToastProps,
};
