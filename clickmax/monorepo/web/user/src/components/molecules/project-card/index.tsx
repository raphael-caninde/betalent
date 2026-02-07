import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { cn } from '@/shared/lib/classnames'

type ProjectCardProps = {
  slug: string
  name: string
  imageIconUrl?: string
  blank?: boolean
  marketplace?: boolean
  isAffiliationActive: boolean
  isAvailableForAffiliation: boolean
}

export default function ProjectCard({
  slug,
  name,
  imageIconUrl,
  blank,
  marketplace,
  isAffiliationActive,
  isAvailableForAffiliation,
}: ProjectCardProps) {
  const { orgSlug } = useRouterHook()

  const { t: translations } = useTranslation()
  const t = translations('Components.ProjectCard', { returnObjects: true })

  const titleSplit = name?.split(' ')
  const titleAbbr =
    titleSplit.length > 1
      ? `${titleSplit?.[0]?.charAt(0) ?? ''}${titleSplit?.[titleSplit.length - 1]?.charAt(0) ?? ''}`.toUpperCase()
      : `${name.substring(0, 2)}`.toUpperCase()

  /*   const { isProjectsAffiliated } = useRouter() */

  const isProjectsAffiliated = false

  const affiliationActive = isAffiliationActive ? t.active : t.inactive

  if (marketplace) {
    return (
      <Link to={`/${orgSlug}/marketplace`}>
        <div className="flex min-h-[386px] w-[304px] flex-col gap-2 rounded-2xl bg-card-project-marketplace p-8">
          <p className="font-semibold text-white text-xs">{t.marketplace}</p>
          <p className="font-semibold text-[22px] text-white">{t.marketplaceTitle}</p>
          <p className="font-medium text-white text-xs">{t.marketplaceDescription}</p>
        </div>
      </Link>
    )
  }

  if (blank) {
    return (
      <Link to="/org/projects/create">
        <div className="flex min-h-[386px] w-[304px] items-center justify-center rounded-2xl border border-gray-400 border-dashed">
          <div className="flex flex-col items-center gap-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-800 font-bold text-2xl text-white">
              +
            </div>
            <p className="font-medium text-gray-900 text-sm">{t.createNew}</p>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <div className="relative flex min-h-[386px] w-[304px] flex-col justify-between rounded-2xl bg-white px-6 py-10">
      {isProjectsAffiliated && (
        <p className="absolute top-6 right-6 rounded-full bg-primary-100 px-2 py-1 font-semibold text-[9px] text-primary-800 uppercase">
          {t.affiliated}
        </p>
      )}
      {isAvailableForAffiliation && !isProjectsAffiliated && (
        <p className="absolute top-6 right-6 rounded-full bg-[#B3FF53] px-2 py-1 font-semibold text-[9px] text-primary-800 uppercase">
          {t.qualifiedAffiliation}
        </p>
      )}
      <div className="flex flex-col gap-8">
        {imageIconUrl ? (
          <img
            src={imageIconUrl}
            alt={'Logo'}
            width={64}
            height={64}
            className="z-20 min-h-[64px] min-w-[64px] rounded-full"
          />
        ) : (
          <div
            className={cn(
              'flex min-h-[64px] max-w-[64px] items-center justify-center rounded-full bg-card-project font-semibold text-2xl text-white',
            )}
          >
            {titleAbbr}
          </div>
        )}
        <p className="font-semibold text-black-base text-lg capitalize">{name}</p>
      </div>
      <div className="flex flex-col gap-6">
        {isProjectsAffiliated && (
          <span className="flex items-center gap-2 font-semibold text-gray-600 text-xs uppercase">
            <p
              className={cn(
                'h-2 w-2 rounded-full',
                isAffiliationActive ? 'bg-[#18B700]' : 'bg-[#FF4842]',
              )}
            />
            {affiliationActive}
          </span>
        )}
        <hr />
        {isAffiliationActive || !isProjectsAffiliated ? (
          <Link
            to={`/org/projects/${slug}/edit/dashboard`}
            className="max-w-max font-semibold text-primary-500 text-sm"
          >
            {t.config}
          </Link>
        ) : (
          <button
            type="button"
            /*   onClick={() =>
              modalActions.open({ id: Modals.INACTIVE_PROJECT_MODAL })
            } */
            className="max-w-max font-semibold text-primary-500 text-sm"
          >
            {t.config}
          </button>
        )}
      </div>
    </div>
  )
}
