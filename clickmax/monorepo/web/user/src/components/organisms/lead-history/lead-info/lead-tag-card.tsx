import type { GetLeadById2xx } from '@clickmax/crm-sdk'
import { Skeleton } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Tag } from '@/components/atoms/tag'
import useRouterHook from '@/hook/use-router'
import { openDeleteTagFromLeadsModal } from '@/store/modals/open-modals'
import { LeadInfoCard } from './lead-info-card'

export interface LeadTagCardPros {
  lead?: GetLeadById2xx
}

export const LeadTagCard = ({ lead }: LeadTagCardPros) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Body.tagInfo', { returnObjects: true })

  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()

  if (!lead) return <Skeleton className="h-[224px] w-full rounded-[14px]" />

  return (
    <LeadInfoCard
      title={t.title}
      onEdit={() =>
        navigate({
          to: `/${orgSlug}/leads/${lead?.id}/edit`,
        })
      }
    >
      <div className="flex flex-wrap content-start items-start gap-2 self-stretch">
        {lead?.tags?.map((tag) => (
          <Tag
            key={tag.id}
            badgeColor={`#${tag.color}`}
            onDelete={() =>
              openDeleteTagFromLeadsModal({
                tagId: tag.id,
                leadId: lead.id,
              })
            }
          >
            {tag.name}
          </Tag>
        ))}
      </div>
    </LeadInfoCard>
  )
}
