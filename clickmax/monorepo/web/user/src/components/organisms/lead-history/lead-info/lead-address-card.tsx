import type { GetLeadById2xx } from '@clickmax/crm-sdk'
import { Skeleton } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { MapsEarth } from '@/shared/ui/icons'
import { LeadInfoCard } from './lead-info-card'
import { LeadInfoItem } from './lead-info-item'

export interface LeadAddressCardPros {
  lead?: GetLeadById2xx
}

export const LeadAddressCard = ({ lead }: LeadAddressCardPros) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Body.addressInfo', { returnObjects: true })

  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()

  if (!lead) return <Skeleton className="h-[501px] w-full rounded-[14px]" />

  return (
    <LeadInfoCard
      title={t.title}
      onEdit={() =>
        navigate({
          to: `/${orgSlug}/leads/${lead?.id}/edit`,
        })
      }
    >
      <div className="flex flex-col gap-4">
        <LeadInfoItem label={t.zipcode} value={lead?.address?.zipCode} icon={<MapsEarth />} />
        <LeadInfoItem label={t.country} value={lead?.address?.country} icon={<MapsEarth />} />
        <LeadInfoItem
          label={t.cityState}
          value={lead?.address?.city ? `${lead?.address?.city}/${lead?.address?.state}` : ''}
          icon={<MapsEarth />}
        />
        <LeadInfoItem label={t.address} value={lead?.address?.street} icon={<MapsEarth />} />
        <LeadInfoItem label={t.number} value={lead?.address?.number} icon={<MapsEarth />} />
        <LeadInfoItem label={t.complement} value={lead?.address?.complement} icon={<MapsEarth />} />
        <LeadInfoItem
          label={t.neighborhood}
          value={lead?.address?.neighborhood}
          icon={<MapsEarth />}
        />
      </div>
    </LeadInfoCard>
  )
}
