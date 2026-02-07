import type { GetMostAccessedSalesPages2xxPagesItem } from '@clickmax/crm-sdk'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import * as React from 'react'
import IconsAtoms from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

const Accordion = AccordionPrimitive.Root

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ children, className, ...props }, ref) => (
  <AccordionPrimitive.Item
    className={cn(
      'overflow-hidden rounded-xl bg-neutral-50/80 p-4 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.05),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-2px_rgba(60,68,77,0.04)] duration-300 ease-in-out',
      'data-[state=open]:bg-[#FCFCFD] data-[state=open]:shadow-[0px_0px_0px_1px_rgba(60,68,77,0.08),_0px_0.75px_0.75px_0px_rgba(60,68,77,0.08),_0px_2px_3px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06)]',
      className,
    )}
    {...props}
    ref={ref}
  >
    {children}
  </AccordionPrimitive.Item>
))
AccordionItem.displayName = 'AccordionItem'

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ children, className, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex w-full max-w-full overflow-x-hidden">
    <AccordionPrimitive.Trigger
      className={cn(
        'group flex w-full max-w-full flex-1 cursor-pointer items-center justify-between gap-3 overflow-x-hidden font-inter font-medium text-[#8B8D98] text-sm leading-tight outline-none',
        className,
      )}
      {...props}
      ref={ref}
    >
      {children}
      <div className="flex h-7 min-w-7 items-center justify-center gap-2 rounded-[122px] bg-[#FAFAFA] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.02),_0px_1px_1px_0px_rgba(0,0,0,0.04)] outline outline-2 outline-[#313335]/10 outline-offset-[-1px]">
        <IconsAtoms.NewCaret
          aria-hidden
          className="group-data-[state=open]:-rotate-[90deg] size-4 rotate-[90deg] text-[#1C2024] transition-transform duration-300 ease-[cubic-bezier(0.87,_0,_0.13,_1)]"
        />
      </div>
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
))
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ children, className, ...props }, ref) => (
  <AccordionPrimitive.Content
    className={cn(
      'overflow-hidden pt-6 data-[state=closed]:animate-slideUp data-[state=open]:animate-slideDown',
      className,
    )}
    {...props}
    ref={ref}
  >
    {children}
  </AccordionPrimitive.Content>
))
AccordionContent.displayName = AccordionPrimitive.Content.displayName

type ContentTriggerProps = {
  page: GetMostAccessedSalesPages2xxPagesItem
  index: number
}

const ContentTrigger = ({ page, index }: ContentTriggerProps) => {
  return (
    <div className="flex flex-1 items-center gap-2 overflow-x-hidden">
      <div
        className={cn(
          'flex h-6 min-w-6 items-center justify-center rounded-full bg-gradient-to-t text-white group-data-[active="false"]:opacity-25',
          {
            'from-[#FFEA00] to-[#FED600]': index === 0,
            'from-[#E6E6E6] to-[#C9C9C9]': index === 1,
            'from-[#FAE5BD] to-[#E0B057]': index === 2,
          },
        )}
      >
        <IconsAtoms.Medal />
      </div>
      <div className="flex w-min flex-1 flex-col items-start gap-1 overflow-x-hidden">
        <span className="max-w-full overflow-x-hidden truncate font-inter font-medium text-[#1F2123] text-sm leading-tight group-data-[active='false']:text-[#989EA4]">
          {page.name}
        </span>
        <span className="max-w-full overflow-x-hidden truncate font-inter font-normal text-[#989EA4] text-[10px] leading-tight">
          {page.funnelName ?? '-'}
        </span>
      </div>
    </div>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent, ContentTrigger }
