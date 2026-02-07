import type { ListRecentActivitiesByOwner2xxItem } from '@clickmax/crm-sdk'
import { Link } from '@tanstack/react-router'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/utils/format-currency'
import { formatRelativeDate } from '@/utils/format-relative-date'
import { getActivityIcon } from '@/utils/get-activity-icon'
import { getActivityName } from '@/utils/get-activity-name'

type ItemProps = {
  event: ListRecentActivitiesByOwner2xxItem
}

export function Item({ event }: ItemProps) {
  const { orgSlug } = useRouterHook()

  const isPurchase = event.eventName === 'checkout.transaction.paid.v1'

  return (
    <div className="flex h-full min-w-[240px] flex-col items-start justify-start gap-6 rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm sm:min-w-[300px] sm:p-8">
      <div className="flex w-full flex-col gap-4">
        <div className="flex w-full items-center justify-between">
          <div className="inline-flex h-8 w-8 flex-col items-center justify-center rounded-full bg-[#F0F0F3] shadow-[1px_2px_0px_0px_rgba(255,_255,_255,_0.50)_inset] outline outline-1 outline-[#E8E8EC] outline-offset-[-1px]">
            <span className="text-center font-plus-jakarta-sans font-semibold text-[#1C2024] text-xs uppercase">
              {event.lead?.name?.substring(0, 2)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link to={`/${orgSlug}/leads/${event.leadId}`}>
              <div className="flex h-7 w-7 items-center justify-center gap-2 rounded-[122px] bg-[#D4FF00] shadow-[inset_-1px_-1px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1px_0px_0px_rgba(233,255,186,1.00)]">
                <IconsAtoms.ArrowRightv2 className="size-4 rotate-[-45deg] text-[#1C2024]" />
              </div>
            </Link>
          </div>
        </div>

        <div className="flex max-w-full flex-col flex-wrap gap-1 overflow-x-hidden">
          <span className="max-w-full truncate font-inter font-semibold text-[#1F2123] text-sm leading-tight">
            {event.lead?.name}
          </span>
          <span className="max-w-full truncate font-inter font-normal text-[#80838D] text-xs leading-none empty:hidden">
            {event.funnel?.name}
          </span>
        </div>

        <div
          className={cn(
            '-outline-offset-2 flex w-full flex-row items-center gap-2 rounded-2xl border-2 border-transparent bg-[#000]/[2%] p-4 outline outline-2 outline-transparent',
            {
              'bg-[#000] bg-[linear-gradient(0deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.16)_100%)] text-red-500 outline-[#ffffff7a]':
                isPurchase,
            },
          )}
        >
          <div
            className={cn('relative h-8 min-w-8 rounded-full bg-neutral-900', {
              'bg-[#D4FF00]': isPurchase,
            })}
          >
            <div className="relative top-[10px] flex items-center justify-center text-white">
              {getActivityIcon({
                isPurchase,
                eventName: event.eventName,
              })}
            </div>
          </div>

          <div className="flex max-w-full flex-col gap-0.5 overflow-x-hidden">
            <span
              className={cn(
                'max-w-full truncate font-inter font-semibold text-neutral-900 text-sm leading-tight sm:text-base',
                {
                  'text-[#D4FF00]': isPurchase,
                },
              )}
            >
              {getActivityName({
                eventName: event.eventName,
                translatedEventName: event.translatedEventName,
              })}
            </span>
            <span className="max-w-full truncate font-inter font-normal text-[#989EA4] text-xs leading-tight empty:hidden">
              {event.offer?.name}
            </span>
            {isPurchase && (event.offer?.newPrice || event.offer?.originalPrice) && (
              <span className="max-w-full truncate font-inter font-normal text-[#989EA4] text-xs leading-tight empty:hidden">
                {formatCurrency((event.offer.newPrice || event.offer.originalPrice || 0) / 100)}
              </span>
            )}
            {(event.message?.name || event.message?.emailSubject) && (
              <span className="max-w-full truncate font-inter font-normal text-[#989EA4] text-xs leading-tight empty:hidden">
                {event.message.name || event.message.emailSubject}
              </span>
            )}
            {event.telegram?.username && (
              <span className="max-w-full truncate font-inter font-normal text-[#989EA4] text-xs leading-tight empty:hidden">
                {event.telegram.username}
              </span>
            )}
            {event.whatsapp?.phoneNumber && (
              <span className="max-w-full truncate font-inter font-normal text-[#989EA4] text-xs leading-tight empty:hidden">
                {event.whatsapp.phoneNumber}
              </span>
            )}
            {event.eventName === 'crm.tag.lead.apply.v1' && event.tag && (
              <div className="flex max-w-[100%] rounded-full bg-neutral-900 px-3 py-2">
                <span className="truncate text-center font-inter font-medium text-[#F4F5F5] text-[10px] leading-tight">
                  {event.tag.name}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <span className="mt-auto font-inter font-normal text-[#989EA4] text-xs leading-tight">
        {formatRelativeDate(event.createdAt)}
      </span>
    </div>
  )
}
