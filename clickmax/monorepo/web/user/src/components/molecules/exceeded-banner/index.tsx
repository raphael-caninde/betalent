import { Button } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'

interface ExceededBannerProps {
  type?: 'default' | 'funnels' | 'pages' | 'projects' | 'products' | 'template' | 'lists' | 'tags'
  current: number
  limit: number
  classNameBtn?: string
}

export default function ExceededBanner({
  type,
  current,
  limit,
  classNameBtn,
}: ExceededBannerProps) {
  const { t: translations } = useTranslation()
  const t = translations('ExceededModal', { returnObjects: true })
  const { data: profile } = useUserQuery()
  const { orgSlug } = useRouterHook()

  const limitReached = current >= limit

  const borderColorClass = limitReached ? 'border-[#FEA400]' : 'border-[#E0E4E7]'
  const iconColor = limitReached ? '#FEA400' : '#6C737F'
  const titleColor = limitReached ? '#FEA400' : '#1C2024'

  if (profile?.access?.features?.plan_type !== 'freemium') return <></>

  return (
    <div
      className={`flex w-full flex-wrap items-center justify-between gap-4 rounded-xl border-2 bg-white/70 p-6 ${borderColorClass}`}
    >
      <div className="flex items-start gap-4">
        {limitReached && (
          <Icons.AlertCircleV2 className="mt-2 min-w-6" style={{ color: iconColor }} />
        )}

        <div className="flex flex-col gap-1">
          <h3 className="font-normal text-base" style={{ color: titleColor }}>
            {`${current}/${t.Type[type as keyof typeof t.Type]?.created.replace('{count}', String(limit))}`}
          </h3>
          <p className="font-normal text-[#989EA4] text-xs">
            {t.Type[type as keyof typeof t.Type]?.alert}
          </p>
        </div>
      </div>

      <Button
        size="small"
        asChild
        colorScheme="black"
        className={cn(
          'gradient-header-button-selected flex min-w-[208px] items-center gap-4',
          classNameBtn,
        )}
      >
        <Link to={`/${orgSlug}/settings/profile/plans`}>
          <p className="mx-auto flex-1 text-center font-inter font-medium text-sm">
            {t.goPlans ?? 'Ver planos clickmax'}
          </p>

          <div className="flex items-center justify-center rounded-full bg-[#D4FF00] p-2">
            <Icons.ArrowRightv2 className="h-4 w-4 text-[#1C2024]" />
          </div>
        </Link>
      </Button>
    </div>
  )
}
