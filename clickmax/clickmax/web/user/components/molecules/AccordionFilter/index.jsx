'use client'

import * as React from 'react'
import * as Accordion from '@radix-ui/react-accordion'
import { cn } from '@/utils/classnames'

import { Icons } from '@/components/atoms'

const AccordionTrigger = React.forwardRef(
  ({ children, className, ...props }, forwardedRef) => (
    <Accordion.Header className="w-full flex">
      <Accordion.Trigger
        ref={forwardedRef}
        className={cn('group cursor-pointer flex h-6 mb-4 flex-1 items-center justify-between text-[15px] leading-none outline-none', className)}
        {...props}
      >
        {children}
        <Icons.ArrowDown
          width={12}
          height={12}
          className={cn(
            'group-data-[state=open]:rotate-180 group-data-[state=open]:duration-500',
            'group-data-[state=closed]:rotate-0 group-data-[state=closed]:duration-500',
            'ease-in-out'
          )}
        />
      </Accordion.Trigger>
    </Accordion.Header>
  )
)
AccordionTrigger.displayName = Accordion.AccordionTrigger.displayName

const AccordionContent = React.forwardRef(({ children, className, childrenClassName, ...props }, forwardedRef) => (
  <Accordion.Content
    className={cn(
      'data-[state=open]:animate-slideDown data-[state=closed]:animate-slideUp overflow-hidden text-[15px]',
      className
    )}
    {...props}
    ref={forwardedRef}
  >
    <div className={cn('py-4 px-5 flex flex-col gap-8', childrenClassName)}>{children}</div>
  </Accordion.Content>
))

AccordionContent.displayName = Accordion.AccordionContent.displayName

const AccordionItem = React.forwardRef(({ children, className, ...props }, forwardedRef) => (
  <Accordion.Item
    className={cn(
      'mt-px overflow-hidden first:mt-0 first:rounded-t last:rounded-b focus-within:relative focus-within:z-10 ',
      className
    )}
    {...props}
    ref={forwardedRef}
  >
    {children}
  </Accordion.Item>
))

AccordionItem.displayName = Accordion.AccordionItem.displayName

export { AccordionItem, AccordionContent, AccordionTrigger }
