import { Button } from '@clickmax/ui'
import { UserFocus } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import { EmptyState } from '@/components/molecules/empty-state'
import useRouterHook from '@/hook/use-router'
import { useGetLeadsDashboardQuery } from '@/services/crm/use-crm-query'
import { formatNumber } from '@/utils/format-number'

export function LeadsOverview() {
  const {
    t: translations,
    i18n: { language },
  } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const { orgSlug } = useRouterHook()
  const { data: dataLeadsDashboard } = useGetLeadsDashboardQuery()

  return (
    <div className="flex h-full w-full max-w-[639px] rounded-2xl bg-[#1F2123] shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
      <div className="flex w-full flex-col gap-6 overflow-hidden bg-[url('/images/bg-dashboard-point.webp')] bg-cover p-4 bg-blend-darken sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="inline-flex h-8 min-w-8 items-center justify-center overflow-hidden rounded-3xl bg-[#2D3135] shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
              <UserFocus className="size-4 text-[#D4FF00]" />
            </div>

            <span className="font-plus-jakarta-sans font-semibold text-[#F0F0F3] text-lg">
              {t.General.contacts}
            </span>
          </div>

          <Button size="small" asChild className="hidden items-center gap-3 sm:flex">
            <Link to={`/${orgSlug}/leads/lists`}>
              <span className="mx-auto flex-1 text-center">{t.General.registerList}</span>
              <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                  <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
                </div>
              </div>
            </Link>
          </Button>
        </div>

        <div className="flex flex-col items-stretch gap-2 rounded-2xl bg-[radial-gradient(ellipse_100.00%_100.00%_at_50.00%_0.00%,_rgba(255,_255,_255,_0.12)_0%,_rgba(255,_255,_255,_0)_100%)] p-2 pb-6 shadow-[inset_0px_1.5px_0px_0px_rgba(255,255,255,0.08)] outline outline-1 outline-white/[4%] outline-offset-[-1px] backdrop-blur-[6px] sm:flex-row sm:pb-2">
          <div className="flex flex-col items-center gap-1 rounded-xl bg-[radial-gradient(ellipse_63.94%_63.94%_at_50.00%_-0.00%,_rgba(255,_255,_255,_0.12)_0%,_rgba(255,_255,_255,_0)_100%)] bg-white/[1%] px-4 py-[19px] outline outline-1 outline-white/5 outline-offset-[-1px]">
            <span className="text-center font-bold font-plus-jakarta-sans text-[#FCFCFD] text-lg leading-tight">
              {formatNumber(language, dataLeadsDashboard?.totalFlows || 0)}
            </span>
            <span className="text-center font-inter font-medium text-[#B9BBC6] text-sm leading-tight">
              {t.General.totalFlows}
            </span>
          </div>

          <div className="flex flex-col items-center gap-1 rounded-xl bg-[radial-gradient(ellipse_63.94%_63.94%_at_50.00%_-0.00%,_rgba(255,_255,_255,_0.12)_0%,_rgba(255,_255,_255,_0)_100%)] bg-white/[1%] px-4 py-[19px] outline outline-1 outline-white/5 outline-offset-[-1px]">
            <span className="text-center font-bold font-plus-jakarta-sans text-[#FCFCFD] text-lg leading-tight">
              {formatNumber(language, dataLeadsDashboard?.totalEngagedContacts || 0)}
            </span>
            <span className="text-center font-inter font-medium text-[#B9BBC6] text-sm leading-tight">
              {t.General.totalEngagedContacts}
            </span>
          </div>

          <div className="flex w-full flex-1 flex-col items-center justify-center gap-2">
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-center font-bold font-plus-jakarta-sans text-[#FCFCFD] text-base leading-tight">
                {`${dataLeadsDashboard?.averageEngagementPercentage || 0}%`}
              </span>
              <span className="text-center font-inter font-medium text-[#B9BBC6] text-xs leading-tight">
                {t.General.lvlEngagedContacts}
              </span>
            </div>

            <div className="relative flex h-2 w-4/5 rounded-xl bg-[repeating-linear-gradient(-45deg,_rgba(96,_100,_108,.3),_rgba(96,_100,_108,.3)_0.75px,_transparent_0.75px,_transparent_2.5px)] outline outline-[#60646C]/30 outline-[1.50px] sm:w-full sm:max-w-40">
              <div
                className="absolute inset-0 h-2 w-1/2 rounded-[121px] bg-gradient-to-r from-teal-200 via-green-300 to-lime-300 shadow-[inset_-1.5px_-1.5px_0px_0px_rgba(87,174,99,0.20),_inset_0.5px_1.5px_0px_0px_rgba(255,255,255,0.24)]"
                style={{
                  width: `${dataLeadsDashboard?.averageEngagementPercentage || 0}%`,
                }}
              />
            </div>
          </div>
        </div>

        <span className="font-bold font-plus-jakarta-sans text-[#EDEEEF] text-base">
          {t.General.listLeadMoreHeated}
        </span>

        {dataLeadsDashboard?.lists?.length ? (
          <div className="flex h-auto max-h-[346px] flex-col gap-2 overflow-y-auto [-ms-overflow-style:_none] [scrollbar-width:_none]">
            {dataLeadsDashboard?.lists
              .sort((a, b) => {
                if (b.engagementPercentage !== a.engagementPercentage) {
                  return b.engagementPercentage - a.engagementPercentage
                }
                return b.totalContacts - a.totalContacts
              })
              .map((list) => (
                <div
                  key={list.id}
                  className="flex flex-col items-stretch gap-4 rounded-2xl bg-[radial-gradient(ellipse_100.00%_100.00%_at_50.00%_0.00%,_rgba(255,_255,_255,_0.12)_0%,_rgba(255,_255,_255,_0)_100%)] p-4 pb-8 shadow-[inset_0px_1.5px_0px_0px_rgba(255,255,255,0.08)] outline outline-1 outline-white/[4%] outline-offset-[-1px] backdrop-blur-[6px] sm:flex-row sm:gap-3 sm:pb-4"
                >
                  <div className="flex w-full items-stretch gap-3">
                    <div className="flex w-full flex-1 flex-col gap-1 sm:w-auto">
                      <span className="max-w-full overflow-x-hidden truncate font-bold font-plus-jakarta-sans text-[#EDEEEF] text-base leading-tight">
                        {t.General.totalContactsList.replace(
                          '{totalContacts}',
                          formatNumber(language, list.totalContacts || 0),
                        )}
                      </span>
                      <span className="max-w-full overflow-x-hidden truncate font-inter font-medium text-[#989EA4] text-sm leading-tight">
                        {list.name}
                      </span>
                    </div>

                    <div className="hidden flex-1 flex-col items-center justify-center gap-2 sm:flex">
                      <div className="flex items-center justify-center gap-0.5">
                        <span className="text-center font-inter font-medium text-[#B9BBC6] text-[10px] leading-tight">
                          {t.General.lvlEngagedContacts}
                        </span>
                        <span className="text-center font-bold font-plus-jakarta-sans text-[#FCFCFD] text-[10px] leading-tight">
                          {`${list?.engagementPercentage || 0}%`}
                        </span>
                      </div>

                      <div className="relative flex h-2 w-full max-w-40 rounded-xl bg-[repeating-linear-gradient(-45deg,_rgba(96,_100,_108,.3),_rgba(96,_100,_108,.3)_0.75px,_transparent_0.75px,_transparent_2.5px)] outline outline-[#60646C]/30 outline-[1.50px]">
                        <div
                          className="absolute inset-0 h-2 max-w-full rounded-[121px] bg-gradient-to-r from-teal-200 via-green-300 to-lime-300 shadow-[inset_-1.5px_-1.5px_0px_0px_rgba(87,174,99,0.20),_inset_0.5px_1.5px_0px_0px_rgba(255,255,255,0.24)]"
                          style={{
                            width: `${list?.engagementPercentage || 0}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Link to={`/${orgSlug}/leads/lists/${list.id}`}>
                        <div className="flex h-7 w-7 items-center justify-center gap-2 rounded-[122px] bg-[#D4FF00] shadow-[inset_-1px_-1px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1px_0px_0px_rgba(233,255,186,1.00)]">
                          <IconsAtoms.ArrowRightv2 className="size-4 rotate-[-45deg] text-[#1C2024]" />
                        </div>
                      </Link>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col items-center justify-center gap-2 sm:hidden">
                    <div className="flex items-center justify-center gap-0.5">
                      <span className="text-center font-inter font-medium text-[#B9BBC6] text-[10px] leading-tight">
                        {t.General.lvlEngagedContacts}
                      </span>
                      <span className="text-center font-bold font-plus-jakarta-sans text-[#FCFCFD] text-[10px] leading-tight">
                        {`${list?.engagementPercentage || 0}%`}
                      </span>
                    </div>

                    <div className="relative flex h-2 w-4/5 rounded-xl bg-[repeating-linear-gradient(-45deg,_rgba(96,_100,_108,.3),_rgba(96,_100,_108,.3)_0.75px,_transparent_0.75px,_transparent_2.5px)] outline outline-[#60646C]/30 outline-[1.50px]">
                      <div
                        className="absolute inset-0 h-2 max-w-full rounded-[121px] bg-gradient-to-r from-teal-200 via-green-300 to-lime-300 shadow-[inset_-1.5px_-1.5px_0px_0px_rgba(87,174,99,0.20),_inset_0.5px_1.5px_0px_0px_rgba(255,255,255,0.24)]"
                        style={{
                          height: `${list?.engagementPercentage || 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <EmptyState
            title={t.General.leadsDashboardNotFound}
            titleClassName="text-[#EDEEEF]"
            showImage={false}
          >
            <Button
              size="small"
              variant="solid"
              colorScheme="black"
              asChild
              className="mt-auto flex w-full max-w-full items-center gap-3 sm:max-w-max"
            >
              <Link to={`/${orgSlug}/leads/lists`}>
                <span className="mx-auto flex-1 text-center">{t.General.registerList}</span>
                <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                  <div className="flex size-6 items-center justify-center rounded-full bg-[#D4FF00]">
                    <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#1C2024] transition-colors" />
                  </div>
                </div>
              </Link>
            </Button>
          </EmptyState>
        )}

        {Boolean(dataLeadsDashboard?.lists?.length) && (
          <Button
            size="small"
            asChild
            className="mt-auto flex w-full max-w-full items-center gap-3 sm:hidden"
          >
            <Link to={`/${orgSlug}/leads/lists`}>
              <span className="mx-auto flex-1 text-center">{t.General.registerList}</span>
              <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                  <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
                </div>
              </div>
            </Link>
          </Button>
        )}
      </div>
    </div>
  )
}
