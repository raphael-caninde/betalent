import type { GetLeadById2xx } from '@clickmax/crm-sdk'
import { Skeleton } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { LeadInfoCard } from './lead-info-card'

type UtmItemProps = {
  title: string
  utmsList?: (string | undefined)[]
}

const UtmItem = ({ title, utmsList }: UtmItemProps) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Body.utms', { returnObjects: true })

  return (
    <div className="flex w-full flex-col gap-2 rounded-lg border-[#F4F5F5] border-[1.5px] bg-[#ffffffb8] p-4 font-inter font-normal text-sm leading-[150%]">
      <span className="font-inter font-normal text-[#1F2123] text-sm">{title}</span>
      <div className="flex flex-wrap gap-1">
        {utmsList && utmsList.length > 0 ? (
          utmsList?.map((utmName) => (
            <div
              key={utmName}
              className="flex min-h-[24px] items-center justify-center rounded-[4px] border border-[#DEE0E2] bg-[#FAFAFA] px-3 py-1"
            >
              <p className="font-inter font-medium text-[#1F2123] text-[10px]">{utmName}</p>
            </div>
          ))
        ) : (
          <div className="font-inter text-gray-500">{t.empty}</div>
        )}
      </div>
    </div>
  )
}

export interface LeadUTMCardPros {
  lead?: GetLeadById2xx
}

export const LeadUTMCard = ({ lead }: LeadUTMCardPros) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Body.utms', { returnObjects: true })

  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()

  const utmData = useMemo(() => {
    if (!lead?.submissions || !Array.isArray(lead.submissions) || lead.submissions.length === 0) {
      return {
        campaign: [],
        source: [],
        medium: [],
        content: [],
        term: [],
      }
    }

    const utmGroups = {
      campaign: lead.submissions.filter((s) => s.utmCampaign).map((s) => s.utmCampaign),
      source: lead.submissions.filter((s) => s.utmSource).map((s) => s.utmSource),
      medium: lead.submissions.filter((s) => s.utmMedium).map((s) => s.utmMedium),
      content: lead.submissions.filter((s) => s.utmContent).map((s) => s.utmContent),
      term: lead.submissions.filter((s) => s.utmTerm).map((s) => s.utmTerm),
    }

    return {
      campaign: [...new Set(utmGroups.campaign)],
      source: [...new Set(utmGroups.source)],
      medium: [...new Set(utmGroups.medium)],
      content: [...new Set(utmGroups.content)],
      term: [...new Set(utmGroups.term)],
    }
  }, [lead?.submissions])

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
          {lead?.submissions?.length === 0 ? (
            <div className="flex w-full items-center justify-between rounded-lg border-[#F4F5F5] border-[1.5px] bg-[#ffffffb8] p-4 font-inter font-normal text-sm leading-[150%]">
              {t.empty}
            </div>
          ) : (
            <div className="flex w-full flex-col gap-1">
              <UtmItem title={t.types.utmCampaign} utmsList={utmData.campaign} />
              <UtmItem title={t.types.utmSource} utmsList={utmData.source} />
              <UtmItem title={t.types.utmMedium} utmsList={utmData.medium} />
              <UtmItem title={t.types.utmContent} utmsList={utmData.content} />
              <UtmItem title={t.types.utmTerm} utmsList={utmData.term} />
            </div>
          )}
        </div>
      </div>
    </LeadInfoCard>
  )
}
