import * as Accordion from '@radix-ui/react-accordion'
import * as React from 'react'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

interface AccordionTriggerProps {
  children: React.ReactNode
  className?: string
}

const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ children, className, ...props }, forwardedRef) => (
    <Accordion.Header className="flex w-full">
      <Accordion.Trigger
        ref={forwardedRef}
        className={cn(
          'group mb-4 flex h-6 flex-1 cursor-pointer items-center justify-between text-[15px] leading-none outline-none',
          className,
        )}
        {...props}
      >
        {children}
        <Icons.ArrowDown
          width={12}
          height={12}
          className={cn(
            'group-data-[state=open]:rotate-180 group-data-[state=open]:duration-500',
            'group-data-[state=closed]:rotate-0 group-data-[state=closed]:duration-500',
            'ease-in-out',
          )}
        />
      </Accordion.Trigger>
    </Accordion.Header>
  ),
)
AccordionTrigger.displayName = 'AccordionTrigger'

interface AccordionContentProps {
  children: React.ReactNode
  className?: string
  childrenClassName?: string
  onAnimationEnd?: (e: any) => void
}

const AccordionContent = React.forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ children, className, childrenClassName, ...props }, forwardedRef) => (
    <Accordion.Content
      className={cn(
        'overflow-hidden text-[15px] data-[state=closed]:animate-slideUp data-[state=open]:animate-slideDown',
        className,
      )}
      {...props}
      ref={forwardedRef}
    >
      <div className={cn('flex flex-col gap-8 px-5 py-4', childrenClassName)}>{children}</div>
    </Accordion.Content>
  ),
)
AccordionContent.displayName = 'AccordionContent'

interface AccordionItemProps {
  children: React.ReactNode
  value: string
  className?: string
}

const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ children, value, className, ...props }, forwardedRef) => (
    <Accordion.Item
      className={cn(
        'mt-px overflow-hidden first:mt-0 first:rounded-t last:rounded-b focus-within:relative focus-within:z-10',
        className,
      )}
      {...props}
      ref={forwardedRef}
      value={value}
    >
      {children}
    </Accordion.Item>
  ),
)
AccordionItem.displayName = 'AccordionItem'

export { AccordionItem, AccordionContent, AccordionTrigger }
