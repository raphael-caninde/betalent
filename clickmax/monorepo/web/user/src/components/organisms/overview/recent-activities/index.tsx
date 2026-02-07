import { Button } from '@clickmax/ui'
import { FolderSimpleUser } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import { EmptyState } from '@/components/molecules/empty-state'
import useRouterHook from '@/hook/use-router'
import { useListRecentActivitiesByOwnerQuery } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { LoadingRecentActivities } from '../loading'
import { Banner } from './banner'
import { Item } from './item'

export const RecentActivities = () => {
  const { t: translations } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const { projectSlug, orgSlug } = useRouterHook()
  const { data: dataRecentActivities, isLoading: isLoadingRecentActivities } =
    useListRecentActivitiesByOwnerQuery({
      projectSlug,
    })

  if (isLoadingRecentActivities) {
    return <LoadingRecentActivities />
  }

  return (
    <div className="flex w-full flex-col items-stretch justify-between gap-8 overflow-x-hidden sm:gap-0 sm:rounded-2xl sm:shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] sm:outline sm:outline-[#F0F0F3] sm:outline-[1.50px] sm:outline-offset-[-1.50px] lg:flex-row sm:[background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
      <div
        className={cn(
          'flex h-full w-auto flex-col rounded-2xl shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] outline outline-[#F0F0F3] outline-[1.50px] outline-offset-[-1.50px] [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa] sm:flex-1 sm:rounded-none sm:bg-[background:_transparent] sm:pb-12 sm:shadow-none sm:outline-0',
          {
            'overflow-hidden': Boolean(dataRecentActivities?.length),
          },
        )}
      >
        <div className="flex items-center justify-between p-6 sm:p-8">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="inline-flex h-8 min-w-8 items-center justify-center overflow-hidden rounded-3xl bg-[#2D3135] shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
              <FolderSimpleUser className="h-4 w-4 text-[#D4FF00]" />
            </div>

            <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-lg">
              {t.General.recentActivities}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Button size="small" asChild className="hidden items-center gap-3 sm:flex">
              <Link to={`/${orgSlug}/leads`}>
                {t.General.viewContacts}
                <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                  <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                    <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
                  </div>
                </div>
              </Link>
            </Button>
          </div>
        </div>

        {dataRecentActivities?.length ? (
          <>
            <div className="flex h-auto w-auto flex-1 items-stretch gap-2 overflow-x-scroll px-6 py-0.5 [-ms-overflow-style:_none] [scrollbar-width:_none] sm:px-8">
              {(dataRecentActivities || []).map((event) => (
                <Item key={event.id} event={event} />
              ))}
            </div>

            <div className="flex w-full justify-center p-6 sm:hidden sm:p-8">
              <Button size="small" asChild className="flex w-full max-w-full items-center gap-3">
                <Link to={`/${orgSlug}/leads`}>
                  <span className="mx-auto flex-1 text-center">{t.General.viewContacts}</span>
                  <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                    <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                      <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
                    </div>
                  </div>
                </Link>
              </Button>
            </div>
          </>
        ) : (
          <EmptyState title={t.General.recentActivitiesNotFound} className="px-6">
            <Button
              size="small"
              variant="outlined"
              asChild
              className="flex w-full max-w-full items-center gap-3 sm:max-w-auto sm:max-w-max"
            >
              <Link to={`/${orgSlug}/creator/funnels`}>
                <span className="mx-auto flex-1 text-center">{t.General.createFunnel}</span>
                <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                  <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                    <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
                  </div>
                </div>
              </Link>
            </Button>
          </EmptyState>
        )}
      </div>

      <Banner />
    </div>
  )
}
