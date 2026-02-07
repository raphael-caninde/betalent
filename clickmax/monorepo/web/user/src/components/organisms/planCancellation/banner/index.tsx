import { Button } from '@clickmax/ui'
import { addDays, differenceInCalendarDays, format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { AlertBanner } from '@/components/atoms/alert-banner'
import Icons from '@/components/atoms/icons'
import { contactInfos } from '@/constants/contact-infos'
import { useUserQuery } from '@/services/user/use-user-query'

export const AlertCanceledPlan = () => {
  const { t: translations } = useTranslation()
  const t = translations('Cancellation.Banner', { returnObjects: true })

  const { data } = useUserQuery()
  const cancelledAt =
    data?.onGoingPlansSubscriptionChanges?.type === 'Cancel'
      ? data?.onGoingPlansSubscriptionChanges?.canceledAt
      : undefined

  const now = new Date()
  const expirationDate = addDays(cancelledAt || new Date(), 60)
  const daysLeft = Math.max(differenceInCalendarDays(expirationDate, now), 0)

  return (
    <AlertBanner
      icon={<Icons.Warning className="mt-2 text-[#FF0052]" />}
      title={`${t.title}${daysLeft}${t.title2}`}
      description={`${t.description}${format(expirationDate, 'dd/MM/yyyy')}${t.description2}`}
      button={
        <Button
          variant="outlined"
          className="gradient-header-button-selected flex min-w-[200px] items-center gap-4 text-white"
        >
          <a
            href={`${contactInfos.wppLink}?text=Ol%C3%A1!%20Gostaria%20de%20verificar%20os%20planos%20dispon%C3%ADveis%20da%20ClickMax`}
            target="_blank"
            className="mx-auto flex-1 text-center font-inter font-medium text-sm"
            rel="noreferrer"
          >
            {t.viewPlans}
          </a>
        </Button>
      }
    />
  )
}
