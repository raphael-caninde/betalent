import { Skeleton } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useListEmailMetricsQuery } from '@/services/hermes/use-hermes-query'
import TriggerQuantityCard from './trigger-quantity-card'

export default function Header() {
  const { t: translations } = useTranslation()
  const t = translations('Triggers', { returnObjects: true })

  const { isWhatsappTriggers } = useRouterHook()

  const { data: emailMetrics, isLoading: isEmailMetricsLoading } = useListEmailMetricsQuery()

  const routeKey = isWhatsappTriggers ? 'Whatsapp' : 'Email'

  if (isEmailMetricsLoading) {
    return (
      <Skeleton className="flex min-h-36 min-w-full rounded-[14px] shadow-box-shadow backdrop-blur-sm" />
    )
  }

  return (
    <div className="flex w-full max-w-full gap-10 overflow-auto rounded-[14px] bg-white/80 p-10 shadow-box-shadow backdrop-blur-sm">
      <div className="flex w-full">
        <TriggerQuantityCard
          type="registered"
          title={t.Tabs[routeKey].Header.registered}
          quantity={emailMetrics?.totalSenderSignatures || 0}
        />
      </div>

      <div className="flex min-w-fit gap-10">
        <TriggerQuantityCard
          type="connected"
          title={t.Tabs[routeKey].Header.connected}
          quantity={emailMetrics?.connectedSenderSignatures || 0}
        />

        <TriggerQuantityCard
          type="disconnected"
          title={t.Tabs[routeKey].Header.disconnected}
          quantity={emailMetrics?.disconnectedSenderSignatures || 0}
        />
      </div>
    </div>
  )
}
