import type { GetFunnelAnalytics2xxSalesHistoryItem } from '@clickmax/crm-sdk'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { useNavigate } from '@tanstack/react-router'
import * as React from 'react'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/utils/format-currency'
import { formatNumber } from '@/utils/format-number'

const Accordion = AccordionPrimitive.Root

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ children, className, ...props }, ref) => (
  <AccordionPrimitive.Item
    className={cn(
      'overflow-hidden rounded-xl bg-neutral-50/80 py-5 pr-7 pl-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.05),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-2px_rgba(60,68,77,0.04)] duration-300 ease-in-out',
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
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      className={cn(
        'group flex flex-1 cursor-pointer items-center justify-between gap-4 font-inter font-medium text-[#8B8D98] text-sm leading-tight outline-none',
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
      'overflow-hidden pt-2 data-[state=closed]:animate-slideUp data-[state=open]:animate-slideDown',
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
  label: string
  value: number | string
}

const ContentTrigger = ({ label, value }: ContentTriggerProps) => {
  return (
    <div
      className={cn(
        'flex w-full flex-col items-start group-data-[state=closed]:gap-1.5',
        'group-data-[state=closed]:flex-row group-data-[state=closed]:items-center group-data-[state=closed]:justify-between',
      )}
    >
      <div className="flex flex-col items-start">
        <span className="font-inter font-medium text-[#989EA4] text-xs">{label}</span>
        <span className="font-inter font-semibold text-[#1F2123] text-sm">{value}</span>
      </div>
    </div>
  )
}

type ContentGrapichProps = {
  data: GetFunnelAnalytics2xxSalesHistoryItem[]
  base: Omit<keyof GetFunnelAnalytics2xxSalesHistoryItem, 'label'>
  isPricing?: boolean
}

const ContentGrapich = ({ data, base, isPricing = false }: ContentGrapichProps) => {
  const { orgSlug } = useRouterHook()
  const navigation = useNavigate()
  const { i18n } = useTranslation()

  const dataEmpty = [...Array(6)]
    .map((_, i) => `string${i + 1}`)
    .map(() => ({
      label: '-',
      leads: 0,
      transactions: 0,
      messagesSent: 0,
      averageTicket: 0,
    }))

  const navigateToPage = (index: number) => {
    const currentDate = new Date()
    const currentMonth = currentDate.getMonth() + 1
    const offset = index - 5
    let calculatedMonth = currentMonth + offset

    if (calculatedMonth < 1) {
      calculatedMonth += 12
    } else if (calculatedMonth > 12) {
      calculatedMonth -= 12
    }
    navigation({ to: `/${orgSlug}/leads?month=${calculatedMonth}` })
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="mt-[38px] grid h-20 grid-cols-6">
        {(data?.length ? data : dataEmpty).map((item, index) => {
          const highestValue = Math.max(
            ...(data.map((history) => Number(history[base as keyof typeof history])) || [0]),
          )
          const percentOfTotal = (Number(item[base as keyof typeof item]) / highestValue) * 100

          const value = Number(item[base as keyof typeof item])

          return (
            <div
              key={index}
              className="group relative flex cursor-pointer items-center justify-center p-[3px]"
            >
              <div className="-translate-x-1/2 absolute right-0 bottom-[calc(100%_+_10px)] left-1/2 hidden w-fit min-w-[45px] items-center justify-center rounded-full px-2 py-1 shadow-[0px_1px_2px_-2px_rgba(28,32,36,0.03),_inset_0px_1.2000000476837158px_0px_0px_rgba(255,255,255,1.00)] outline outline-1 outline-white/10 outline-offset-[-1px] [background:_linear-gradient(0deg,_rgba(255,_255,_255,_0.00)_0%,_rgba(255,_255,_255,_0.10)_100%),_#1C2024] group-hover:flex">
                <span className="font-inter font-semibold text-[#FCFCFD] text-[10px]">
                  <span className="mr-0.5 text-[#D4FF00]">+</span>
                  {isPricing ? formatCurrency(value) : formatNumber(i18n.language, value)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (base === 'leads') {
                    navigateToPage(index)
                  }
                }}
                className="-outline-offset-[1px] before:-inset-[3px] relative z-[1] flex h-full w-3 items-end justify-center rounded-[33px] bg-[#D9D9E0]/40 shadow-[0px_1px_2px_-2px_rgba(28,32,36,0.03),_inset_0px_1.2000000476837158px_0px_0px_rgba(255,255,255,1.00)] outline outline-[#CDCED6]/40 before:absolute before:z-[-1] before:rounded-[32px] before:bg-transparent before:from-[#84DDDB] before:via-[#89E1AF] before:to-[#B5ED7A] before:opacity-20 group-hover:before:bg-gradient-to-b"
              >
                <div
                  className="relative flex min-h-3 w-full rounded-[121px] bg-gradient-to-b from-[#84DDDB] via-[#89E1AF] to-[#B5ED7A] shadow-[inset_-1.5px_-1.5px_0px_0px_rgba(87,174,99,0.20),_inset_0.5px_1.5px_0px_0px_rgba(255,255,255,0.24)]"
                  style={{
                    height: `${percentOfTotal}%`,
                  }}
                >
                  <div className="-translate-x-1/2 absolute top-[6px] left-1/2 h-[3px] w-[3px] rounded-full bg-[#F9F9FB] outline outline-[1.50px] outline-transparent group-hover:bg-transparent group-hover:outline-[#FCFCFD]" />
                </div>
              </button>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-6">
        {data.map((item) => (
          <span
            key={`label-${item.label}`}
            className="text-center font-inter font-semibold text-[#8B8D98] text-[10px]"
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  ContentGrapich,
  ContentTrigger,
}
