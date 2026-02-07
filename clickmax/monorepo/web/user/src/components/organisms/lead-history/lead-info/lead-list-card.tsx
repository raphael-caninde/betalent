import type { GetLeadById2xx } from '@clickmax/crm-sdk'
import { Skeleton } from '@clickmax/ui'
import { Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { Share } from '@/shared/ui/icons'
import { LeadInfoCard } from './lead-info-card'

export interface LeadListCardPros {
  lead?: GetLeadById2xx
}

export const LeadListCard = ({ lead }: LeadListCardPros) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Body.listInfo', { returnObjects: true })

  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()

  if (!lead) return <Skeleton className="h-[224px] w-full rounded-[14px]" />

  return (
    <LeadInfoCard
      title={t.title}
      onEdit={() => {
        navigate({
          to: `/${orgSlug}/leads/${lead?.id}/edit`,
        })
      }}
    >
      <div className="flex flex-col gap-4">
        <div className="flex content-start items-start gap-2 self-stretch">
          {lead?.lists?.length === 0 ? (
            <div className="flex w-full items-center justify-between rounded-lg border-[#F4F5F5] border-[1.5px] bg-[#ffffffb8] p-4 font-inter font-normal text-sm leading-[150%]">
              {t.empty}
            </div>
          ) : (
            <div className="flex w-full flex-col gap-4">
              {lead?.lists?.map(({ id, name }) => {
                return (
                  <Link
                    key={id}
                    to={`/${orgSlug}/leads/lists/${id}`}
                    className="flex w-full items-center justify-between rounded-lg border-[#F4F5F5] border-[1.5px] bg-[#ffffffb8] p-4 font-inter font-normal text-sm leading-[150%]"
                  >
                    {name}

                    <Share />
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </LeadInfoCard>
  )
}
