import { Link } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { AlertBanner } from '@/components/atoms/alert-banner'
import Icons from '@/components/atoms/icons'
import { useCancelBannerStatus } from '@/hook/use-cancel-banner-status'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'

export const AlertCard = () => {
  const { t: translations } = useTranslation()
  const t = translations('Account', { returnObjects: true })

  const { orgSlug } = useRouterHook()
  const { data } = useUserQuery()
  const access = data?.access

  const { status, daysLeft } = useCancelBannerStatus(
    access?.expireAt,
    access?.expired,
    access?.isPlanExpired,
  )

  const paymentLink = access?.manualUpgrade
    ? `${import.meta.env.VITE_PAYMENTS_BASE_URL}/${access?.mainPlanHash}`
    : `/${orgSlug}/settings/profile/plans`

  if (status === 'overdue') {
    const isExternalLink = access?.manualUpgrade

    return (
      <AlertBanner
        icon={<Icons.Warning className="mt-2 text-[#FF0052]" />}
        title={
          daysLeft > 0
            ? `${t.AlertOverdue.title1}${daysLeft}${t.AlertOverdue.title2}`
            : t.AlertOverdue.title3
        }
        description={t.AlertOverdue.description}
        button={
          isExternalLink ? (
            <a
              href={paymentLink}
              target="_blank"
              className="gradient-header-button-selected max-w-[250px] py-[7px] text-center text-[#F4F5F5]"
              rel="noreferrer"
            >
              {t.AlertOverdue.button}
            </a>
          ) : (
            <Link
              to={paymentLink}
              className="gradient-header-button-selected max-w-[250px] py-[7px] text-center text-[#F4F5F5]"
            >
              {t.AlertOverdue.button}
            </Link>
          )
        }
      />
    )
  }

  return (
    <AlertBanner
      icon={<Icons.Warning className="mt-2 text-[#FF0052]" />}
      title={t.AlertExpired.title}
      description={`${t.AlertExpired.description} (${format(
        access?.expireAt ?? new Date(),
        'dd/MM/yyyy',
      )}).`}
    />
  )
}
