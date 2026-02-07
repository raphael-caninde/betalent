import type { GetLeadById2xx } from '@clickmax/crm-sdk'
import { Skeleton } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { Calendar, FinancePassport, Mail, Phone, SingleUser } from '@/shared/ui/icons'
import { LeadInfoCard } from './lead-info-card'
import { LeadInfoItem } from './lead-info-item'

export interface LeadDetailCardPros {
  lead?: GetLeadById2xx
}

export const LeadDetailCard = ({ lead }: LeadDetailCardPros) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Body', { returnObjects: true })

  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()

  const [firstName, lastName] = (lead?.name ?? '').split(' ')

  if (!lead) return <Skeleton className="h-[442px] w-full rounded-[14px]" />

  return (
    <LeadInfoCard
      title={t.info.title}
      onEdit={() =>
        navigate({
          to: `/${orgSlug}/leads/${lead?.id}/edit`,
        })
      }
    >
      <div className="flex flex-col gap-4">
        <LeadInfoItem label={t.info.name} value={firstName} icon={<SingleUser />} />
        <LeadInfoItem label={t.info.lastName} value={lastName} icon={<SingleUser />} />
        <LeadInfoItem label={t.info.email} value={lead?.email} icon={<Mail />} />
        <LeadInfoItem label={t.info.phone} value={`+ ${lead?.telephone}`} icon={<Phone />} />
        <LeadInfoItem label={t.info.document} value={lead.document} icon={<FinancePassport />} />
        <LeadInfoItem
          label={t.info.birthDate}
          value={lead.birthday ? format(new Date(lead.birthday), 'dd/MM/yyyy') : '-'}
          icon={<Calendar />}
        />
      </div>
    </LeadInfoCard>
  )
}
