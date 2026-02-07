import type { ListLeadActivitiesWithEntitiesByLeadId2xxItem } from '@clickmax/crm-sdk'
import { Skeleton } from '@clickmax/ui'
import * as Avatar from '@radix-ui/react-avatar'
import { format, formatDistanceToNow, isToday } from 'date-fns'
import { enUS, ptBR } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import { Tag } from '@/components/atoms/tag'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/utils/format-currency'
import { getActivityIcon } from '@/utils/get-activity-icon'
import { getActivityName } from '@/utils/get-activity-name'

type ActivityItemProp = {
  activity: ListLeadActivitiesWithEntitiesByLeadId2xxItem
}

const ActivityItem = ({ activity }: ActivityItemProp) => {
  const { i18n } = useTranslation()

  const currentLocale = i18n.language === 'pt-BR' || i18n.language === 'pt' ? ptBR : enUS
  const isPt = !!(i18n.language === 'pt-BR' || i18n.language === 'pt')

  const date = activity.createdAt
  const tag = activity?.tag
  const offer = activity?.offer
  const product = activity?.product
  const page = activity?.page
  const funnel = activity?.funnel
  const message = activity?.message
  const transaction = activity?.transaction
  const tracking = activity?.tracking

  const isPurchase = activity.eventName === 'checkout.transaction.paid.v1'

  const formattedDate = isToday(date)
    ? isPt
      ? 'Hoje'
      : 'Today'
    : formatDistanceToNow(date, { locale: currentLocale, addSuffix: true })

  const formattedTime = isPt
    ? format(date, "dd 'de' MMMM 'às' HH:mm", { locale: currentLocale })
    : format(date, "MMMM dd 'at' HH:mm", { locale: currentLocale })

  return (
    <div className="group flex min-h-[96px] items-center gap-4">
      <div className="flex w-full min-w-[120px] max-w-[120px] flex-col gap-1 py-4">
        <p className="font-semibold text-base text-neutral-900 capitalize">{formattedDate}</p>
        <p className="font-normal text-[#989EA4] text-xs">{formattedTime}</p>
      </div>

      <div
        className={cn(
          'relative flex min-h-[96px] w-full items-center gap-4 rounded-2xl bg-[#FFF] p-4',
          {
            'border-2 border-[#ffffff7a] bg-[#000] bg-[linear-gradient(0deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.16)_100%)]':
              isPurchase,
          },
        )}
      >
        <span className="absolute top-[0px] left-[30px] block h-[47px] w-[1px] bg-[#989EA4] group-first:hidden" />
        <span className="absolute bottom-[-16px] left-[30px] block h-[50%] w-[1px] bg-[#989EA4] group-last:hidden" />

        <div
          className={cn('relative h-8 w-8 rounded-full bg-neutral-900', {
            'bg-[#D4FF00]': isPurchase,
          })}
        >
          <p className="relative top-[10px] flex items-center justify-center text-white">
            {getActivityIcon({
              isPurchase,
              eventName: activity.eventName,
            })}
          </p>
        </div>

        <div className="flex w-full flex-col gap-1">
          <div className="flex justify-between gap-4">
            <div className="flex flex-col gap-1">
              <p
                className={cn('font-inter font-semibold text-base text-neutral-900', {
                  'text-[#D4FF00]': isPurchase,
                })}
              >
                {getActivityName({
                  eventName: activity.eventName,
                  translatedEventName: activity.translatedEventName,
                })}
              </p>

              {offer?.name && (
                <p
                  className={cn('font-inter font-normal text-[#989EA4] text-xs', {
                    'text-[#DEE0E2]': isPurchase,
                  })}
                >
                  {offer.name}
                </p>
              )}

              {isPurchase && offer?.originalPrice && (
                <p
                  className={cn('font-inter font-normal text-[#989EA4] text-xs', {
                    'text-[#DEE0E2]': isPurchase,
                  })}
                >
                  {formatCurrency((offer?.newPrice || offer?.originalPrice) / 100)}
                </p>
              )}

              <div className="pt-1">
                {tag && <Tag key={tag?.id}>{tag.name}</Tag>}

                {activity?.name === 'leadUpdatedManual' && (
                  <p className={'font-inter font-normal text-[#989EA4] text-xs normal-case'}>
                    {' '}
                    Atualização feita manualmente{' '}
                  </p>
                )}

                {activity?.name === 'leadCreated' && (
                  <p className={'font-inter font-normal text-[#989EA4] text-xs normal-case'}>
                    {' '}
                    Captação manual{' '}
                  </p>
                )}

                {product && (
                  <p className={'font-inter font-normal text-[#989EA4] text-xs normal-case'}>
                    {' '}
                    {product.name}{' '}
                  </p>
                )}
                {funnel?.name && (
                  <p className={'font-inter font-normal text-[#989EA4] text-xs normal-case'}>
                    {' '}
                    {funnel.name}{' '}
                  </p>
                )}
                {page?.name && (
                  <p className={'font-inter font-normal text-[#989EA4] text-xs normal-case'}>
                    {' '}
                    {page.name}{' '}
                  </p>
                )}
                {message?.messageId && (
                  <p
                    className={
                      'line-clamp-1 font-inter font-normal text-[#989EA4] text-xs capitalize'
                    }
                  >
                    {' '}
                    {message.platform} - {message.name || message?.emailSubject}{' '}
                  </p>
                )}
                {transaction && offer?.originalPrice && (
                  <p className={'font-inter font-normal text-[#989EA4] text-xs normal-case'}>
                    {' '}
                    {formatCurrency((offer?.newPrice || offer?.originalPrice) / 100)}{' '}
                    {transaction.type}
                  </p>
                )}
                {tracking && (
                  <div
                    className={'max-w-sm font-inter font-normal text-[#989EA4] text-xs normal-case'}
                  >
                    {tracking?.utmSource && (
                      <p className="line-clamp-1">Source: {tracking.utmSource}</p>
                    )}
                    {tracking?.utmCampaign && (
                      <p className="line-clamp-1">Campaign: {tracking.utmCampaign}</p>
                    )}
                    {tracking?.utmMedium && (
                      <p className="line-clamp-1">Medium: {tracking.utmMedium}</p>
                    )}
                    {tracking?.utmTerm && <p className="line-clamp-1">Term: {tracking.utmTerm}</p>}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {offer?.imageUrl && (
                <Avatar.Root className="h-16 w-16 overflow-hidden rounded-lg border border-[#ffffff7a]">
                  <Avatar.Image
                    className="h-full w-full object-cover"
                    src={offer?.imageUrl}
                    alt={offer?.name}
                  />
                  <Avatar.Fallback
                    className="flex h-full w-full items-center justify-center bg-neutral-200 font-medium text-neutral-600 text-sm"
                    delayMs={100}
                  >
                    {offer?.name
                      ?.replace?.(/[^a-zA-Z0-9]/g, '')
                      ?.substring(0, 2)
                      ?.toUpperCase() || ''}
                  </Avatar.Fallback>
                </Avatar.Root>
              )}
              {page?.imageUrl && (
                <Avatar.Root className="h-16 w-16 overflow-hidden rounded-lg border border-[#ffffff7a]">
                  <Avatar.Image
                    className="h-full w-full object-cover"
                    src={page?.imageUrl}
                    alt={page?.name}
                  />
                  <Avatar.Fallback
                    className="flex h-full w-full items-center justify-center bg-neutral-200 font-medium text-neutral-600 text-sm"
                    delayMs={100}
                  >
                    {funnel?.imageUrl && (
                      <Avatar.Root className="h-16 w-16 overflow-hidden rounded-lg border border-[#ffffff7a]">
                        <Avatar.Image
                          className="h-full w-full object-cover"
                          src={funnel?.imageUrl}
                          alt={funnel?.name}
                        />
                        <Avatar.Fallback
                          className="flex h-full w-full items-center justify-center bg-neutral-200 font-medium text-neutral-600 text-sm"
                          delayMs={100}
                        >
                          {funnel?.name
                            ?.replace?.(/[^a-zA-Z0-9]/g, '')
                            ?.substring(0, 2)
                            ?.toUpperCase() || ''}
                        </Avatar.Fallback>
                      </Avatar.Root>
                    )}
                  </Avatar.Fallback>
                </Avatar.Root>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

type LeadActivityListProps = {
  isLoading?: boolean
  activities: ListLeadActivitiesWithEntitiesByLeadId2xxItem[]
}

export const LeadActivityList = ({ isLoading, activities }: LeadActivityListProps) => {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-[88px] w-full rounded-2xl" />
        <Skeleton className="h-[88px] w-full rounded-2xl" />
        <Skeleton className="h-[88px] w-full rounded-2xl" />
        <Skeleton className="h-[88px] w-full rounded-2xl" />
        <Skeleton className="h-[88px] w-full rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {activities?.map((activity) => (
        <ActivityItem activity={activity} key={activity.id} />
      ))}
    </div>
  )
}
