'use client'

import * as React from 'react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { cn } from '@/utils/classnames'

import { Icons, Typography } from '@/components/atoms'
import { manrope } from '@/styles/fonts'

const AccordionTrigger = React.forwardRef(
  ({ children, className, ...props }, forwardedRef) => (
    <AccordionPrimitive.Header>
      <AccordionPrimitive.Trigger
        ref={forwardedRef}
        className={cn(className)}
        {...props}
      >
        <Icons.ChevronRight
          width={16}
          height={10}
          className={cn(
            'stroke-primary-max',
            'group-data-[state=open]:rotate-90 group-data-[state=open]:duration-500',
            'group-data-[state=closed]:rotate-0 group-data-[state=closed]:duration-500',
            'ease-in-out'
          )}
        />
        {children}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
)
AccordionTrigger.displayName = AccordionPrimitive.AccordionTrigger.displayName

const AccordionContent = React.forwardRef(
  ({ children, className, ...props }, forwardedRef) => (
    <AccordionPrimitive.Content
      ref={forwardedRef}
      className={cn(className)}
      {...props}
    >
      {children}
    </AccordionPrimitive.Content>
  )
)
AccordionContent.displayName = AccordionPrimitive.AccordionContent.displayName

export default function Accordion ({ items }) {
  return (
    <AccordionPrimitive.Root className="w-full" type="single" collapsible>
      {items.map(item => (
        <AccordionPrimitive.Item
          key={`accordion-key-${item.id}`}
          className="border-b w-full"
          value={`value-${item.id}`}
        >
          <AccordionTrigger className="group flex items-center gap-4 py-6">
            <Typography.Title
              className={cn(
                'font-bold text-base text-heading',
                'group-data-[state=open]:text-primary-max',
                manrope.className
              )}
            >
              {item.title}
            </Typography.Title>
          </AccordionTrigger>
          <AccordionContent
            className={cn(
              'items-center overflow-hidden px-6',
              'data-[state=closed]:animate-slideUp data-[state=open]:animate-slideDown'
            )}
          >
            {item.content}
          </AccordionContent>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  )
}
