import * as AccordionPrimitive from '@radix-ui/react-accordion'
import React from 'react'
import { cn } from '../lib/classnames'
import { ArrowDownSmallBlue } from './icons'

interface AccordionProps {
  children: React.ReactNode
  className?: string
}

const Accordion: React.FC<AccordionProps> = ({ children, className }) => (
  <AccordionPrimitive.Root
    type="single"
    collapsible
    className={cn('flex flex-col gap-4', className)}
  >
    {children}
  </AccordionPrimitive.Root>
)

interface AccordionItemProps {
  children: React.ReactNode
  value: string
  className?: string
}

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  AccordionItemProps
>(({ children, className, value, ...props }, ref) => (
  <AccordionPrimitive.Item ref={ref} value={value} className={cn(className)} {...props}>
    {children}
  </AccordionPrimitive.Item>
))
AccordionItem.displayName = AccordionPrimitive.Item.displayName

interface AccordionTriggerProps extends React.ComponentPropsWithoutRef<'button'> {
  children: React.ReactNode
  className?: string
}

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  AccordionTriggerProps
>(({ children, className, ...props }, ref) => (
  <AccordionPrimitive.Header className="w-full">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        'flex w-full items-center justify-between font-semibold text-primary-700 text-sm [&[data-state=open]>div>svg]:rotate-0',
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-3">
        <ArrowDownSmallBlue className="-rotate-90 transition-transform duration-300" aria-hidden />
        {children}
      </div>
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
))
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName

interface AccordionContentProps {
  children: React.ReactNode
  className?: string
}

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  AccordionContentProps
>(({ children, className, ...props }, ref) => (
  <AccordionPrimitive.Content ref={ref} className={cn('', className)} {...props}>
    <div className="flex flex-col p-4">{children}</div>
  </AccordionPrimitive.Content>
))
AccordionContent.displayName = AccordionPrimitive.Content.displayName

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
