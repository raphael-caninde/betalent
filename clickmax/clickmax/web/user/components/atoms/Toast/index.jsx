'use client'

import * as ToastPrimitive from '@radix-ui/react-toast'
import React, { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import { Icons } from '..'
import { toastActions, toastStore } from '@/store/ducks/toast'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'

const Provider = ToastPrimitive.Provider

const Root = React.forwardRef(({ className, children, ...props }, ref) => (
  <ToastPrimitive.Root
    ref={ref}
    className={cn(
      'bg-white relative max-w-[335px] rounded-md shadow-md p-4 grid [grid-template-areas:_"action_title_close"_"action_description_close"] grid-cols-[28px_265px_28px] justify-center items-center data-[state=open]:animate-slideIn data-[state=closed]:animate-hide data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-[transform_200ms_ease-out] data-[swipe=end]:animate-swipeOut',
      'after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:bg-zinc-200 after:rounded-bl after:rounded-br',
      className,
    )}
    {...props}
  >
    {children}
  </ToastPrimitive.Root>
))
Root.displayName = ToastPrimitive.Root.displayName

const Title = React.forwardRef(({ className, children, ...props }, ref) => (
  <ToastPrimitive.Title
    ref={ref}
    className={cn(
      '[grid-area:_title] pb-[5px] pl-4 ml-[10px] border-l-2 text-heading text-sm font-semibold leading-tight',
      className
    )}
    {...props}
  >
    {children}
  </ToastPrimitive.Title>
))
Title.displayName = ToastPrimitive.Title.displayName

const Description = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <ToastPrimitive.Description
      ref={ref}
      className={cn(
        '[grid-area:_description] pl-4 border-l-2 ml-[10px] text-slate-500 text-sm font-medium',
        className
      )}
      {...props}
    >
      {children}
    </ToastPrimitive.Description>
  )
)
Description.displayName = ToastPrimitive.Description.displayName

const Action = React.forwardRef(({ className, children, ...props }, ref) => (
  <ToastPrimitive.Action
    ref={ref}
    className={cn(
      '[grid-area:_action] w-full flex justify-start',
      className
    )}
    {...props}
  >
    {children}
  </ToastPrimitive.Action>
))
Action.displayName = ToastPrimitive.Action.displayName

const Close = React.forwardRef(({ className, children, ...props }, ref) => (
  <ToastPrimitive.Close
    ref={ref}
    className={cn('[grid-area:_close] mb-12', className)}
    {...props}
  >
    {children}
  </ToastPrimitive.Close>
))
Close.displayName = ToastPrimitive.Close.displayName

const Viewport = React.forwardRef(({ className, children, ...props }, ref) => (
  <ToastPrimitive.Viewport
    ref={ref}
    className={cn(
      '[--viewport-padding:_25px] fixed top-0 right-0 flex flex-col p-[var(--viewport-padding)] gap-[10px] justify-start w-[390px] max-w-[100vw] m-0 list-none z-[2147483647] outline-none',
      className,
    )}
    {...props}
  >
    {children}
  </ToastPrimitive.Viewport>
))
Viewport.displayName = ToastPrimitive.Viewport.displayName

export default function Toast () {
  const t = useTranslations('Components.Toast')

  const {
    show,
    type,
    options: { title, description },
  } = useSnapshot(toastStore)

  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let timeout
    let interval

    if (show) {
      let elapsedTime = 0

      interval = setInterval(() => {
        elapsedTime += 60
        const progressValue = Math.min((elapsedTime / 4000) * 100, 100)
        setProgress(progressValue)
      }, 60)

      timeout = setTimeout(() => {
        toastActions.close()
        clearTimeout(timeout)
        setProgress(0)
      }, 4500)
    }

    return () => {
      clearTimeout(timeout)
      clearInterval(interval)
    }
  }, [show])

  return (
    <Provider swipeDirection="right">
      <Root open={show}>
        <div
          style={{ width: progress + '%' }}
          className={cn(
            'absolute inset-x-0 bottom-0 h-1  rounded-bl rounded-br z-10 transition-all ease-linear',
            `${type === 'success' ? 'bg-success-max' : 'bg-error-max'}`
          )}
        ></div>
        {type === 'success' && (
          <>
            <Action altText="Close toast">
              <Icons.CheckCircle
                width={28}
                height={28}
                className="stroke-white fill-success-max cursor-default"
              />
            </Action>
            <Title>{title}</Title>
            <Description>{description}</Description>
          </>
        )}
        {type === 'error' && (
          <>
            <Action altText="Close toast">
              <Icons.CloseCircle
                width={28}
                height={28}
                className="stroke-white fill-error-max cursor-default"
              />
            </Action>
            <Title>{title || t('error')}</Title>
            <Description>{description || t('description')}</Description>
          </>
        )}
        <Close altText="Close toast" onClick={() => toastActions.close()}>
          <Icons.Close width={12} height={12} className="stroke-subtitle" />
        </Close>
      </Root>
      <Viewport />
    </Provider>
  )
}
