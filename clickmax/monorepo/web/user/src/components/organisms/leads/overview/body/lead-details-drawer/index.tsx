import { Icons, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { Link } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/atoms/chip'
import IconsAtoms from '@/components/atoms/icons'
import type { statusColors } from '@/components/atoms/status-badge'
import StatusBadge from '@/components/atoms/status-badge'
import Tooltip from '@/components/atoms/tooltip'
import Table from '@/components/molecules/table'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import {
  useGetLeadByIdMutation,
  useListLeadActivitiesByLeadIdMutation,
} from '@/services/crm/use-crm-mutation'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetHeader, SheetSubtitle, SheetTitle } from '@/shared/ui/sheet'

export const LeadDetailsDrawer = NiceModal.create(
  ({
    lead,
  }: {
    lead: {
      createdAt?: Date
      name?: string
      email: string
      telephone?: string
      kanbanId?: string
      id?: string
      birthday?: Date
      tags?: { name: string; color: string }[]
    }
  }) => {
    const { orgSlug } = useRouterHook()
    const { visible, close } = useSheet()
    const { t: translations } = useTranslation()
    const t = translations('Profile.Drawers.HistoryPayment', {
      returnObjects: true,
    })
    const t2 = translations('LeadHistory.Body.TypeTransaction', {
      returnObjects: true,
    })
    const t3 = translations('LeadHistory.Body.Status', {
      returnObjects: true,
    })
    const t4 = translations('LeadHistory.Body', {
      returnObjects: true,
    })

    const { mutateAsync: showLeadActivities, data: showLeadActivitiesData } =
      useListLeadActivitiesByLeadIdMutation()

    const { mutateAsync: showLead, data: showLeadData } = useGetLeadByIdMutation()

    useEffect(() => {
      if (lead?.id) {
        showLead(lead.id)
        showLeadActivities(lead.id)
      }
    }, [lead])

    const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

    const contactInfo = [
      {
        title: t.drawer.email,
        value: lead?.email || '-',
      },
      {
        title: t.drawer.telephone,
        value: lead?.telephone || '-',
      },
      {
        title: t.drawer.birthday,
        value: lead?.birthday ? format(lead?.birthday, 'dd/MM/yyyy') : '-',
      },
    ]

    const columns = [
      {
        column: <div className="min-w-[100px]">{t4.transactionType}</div>,
      },
      {
        column: <div className="min-w-[261px] max-w-[261px]">{t4.transactionDescription}</div>,
      },
      {
        column: <div className="min-w-[130px]">{t4.creationDate}</div>,
      },
      {
        column: <div className="min-w-[189px] max-w-[189px]">{t4.status}</div>,
      },
    ]

    interface Event {
      category: string
      createdAt: string
      eventName: string
      id: string
      leadId: string
      meta?: {
        tag?: {
          name: string
        }
        transactionId?: string
      }
      name: string
    }

    const rows = showLeadActivitiesData?.map((event) => {
      const meta = event.meta as Event['meta'] | undefined // Faz o cast de tipo corretamente

      return [
        {
          item: (
            <StatusBadge status={event.category as keyof typeof statusColors}>
              {t2[event.category as keyof typeof t2]}
            </StatusBadge>
          ),
        },
        {
          item: (
            <div className="min-w-[261px] max-w-[261px]">
              <p className="max-w-[260px] truncate">
                {event.category === 'tag' ? meta?.tag?.name : meta?.transactionId || ''}
              </p>
            </div>
          ),
        },
        {
          item: (
            <div className="min-w-[150px]">
              <p>{format(event.createdAt, 'dd/MM/yyyy')}</p>
            </div>
          ),
        },
        {
          item: (
            <div className="min-w-[189px] max-w-[189px]">
              <StatusBadge status={event.name as keyof typeof statusColors}>
                {t3[event.name as keyof typeof t3]}
              </StatusBadge>
            </div>
          ),
        },
      ]
    })

    return (
      <Sheet open={visible} onOpenChange={close}>
        <SheetContent side="right" className="bg-[#F8F9FA] p-0 focus:outline-none sm:max-w-[936px]">
          <SheetHeader className="bg-white px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-4">
                  <SheetTitle className="whitespace-nowrap text-[24px] text-black-base">
                    {lead?.name}
                  </SheetTitle>
                  <div className="flex flex-wrap gap-2">
                    {lead?.tags?.map((tag) => (
                      <Chip key={tag.name} badgeColor={`#${tag.color}`} size="small">
                        {tag.name.toUpperCase()}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <SheetSubtitle>{lead?.email}</SheetSubtitle>
                  <Tooltip
                    side="bottom"
                    open={openTooltip[0] || undefined}
                    message={openTooltip[0] ? t.drawer.tooltip.copied : t.drawer.tooltip.copyEmail}
                  >
                    <Icons.Copy
                      width={16}
                      height={16}
                      color="#7A8696"
                      className="cursor-pointer"
                      onClick={() => handleTooltipCopy(lead.email)}
                    />
                  </Tooltip>
                </div>
              </div>
              <Link
                to={`${orgSlug}/leads/${lead?.id}`}
                className="cursor-pointer"
                onClick={() => close()}
              >
                <IconsAtoms.Share3 width={24} height={24} />
              </Link>
            </div>
          </SheetHeader>
          <div className="flex flex-col gap-[10px] px-6 pt-4">
            <div className="rounded-2xl bg-white px-6 py-4">
              <p className="pb-6 font-manrope font-semibold text-[14px] leading-[16.8px]">
                {t.drawer.title}
              </p>
              <div className="flex gap-24">
                {contactInfo.map((info, index) => (
                  <div className="flex flex-col gap-4" key={info.title}>
                    <Label className="font-manrope text-gray-500 text-xs leading-[18px]">
                      {info.title}
                    </Label>
                    <div className="flex items-center gap-2">
                      <p className="font-manrope text-black-base text-sm leading-[21px]">
                        {info.value}
                      </p>
                      {index === 0 && (
                        <Tooltip
                          side="bottom"
                          open={openTooltip[1] || undefined}
                          message={
                            openTooltip[1] ? t.drawer.tooltip.copied : t.drawer.tooltip.copyEmail
                          }
                        >
                          <Icons.Copy
                            width={16}
                            height={16}
                            color="#7A8696"
                            className="cursor-pointer"
                            onClick={() => handleTooltipCopy(info.value, 1)}
                          />
                        </Tooltip>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex h-full w-full flex-col gap-6 rounded-2xl bg-white p-6">
              <p className="font-semibold text-black-base text-lg">{t4.utm}</p>
              {showLeadData?.submissions && showLeadData?.submissions.length > 0 ? (
                showLeadData?.submissions.map((utm) => (
                  <div key={utm.utmTerm} className="flex flex-row flex-wrap gap-x-[60px]">
                    {Object.entries(utm).map(([key, value]) => (
                      <div
                        key={key}
                        className={cn(
                          '-tracking-[0.065px] flex min-w-[45%] justify-between py-[14px] text-black-base text-sm leading-[120%]',
                          key !== 'utmTerm' && 'border-gray-300 border-b',
                        )}
                      >
                        <span>{t4[key as keyof typeof t4] as string}</span>
                        <span>{value || '-'}</span>
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                <div className="w-full items-center justify-center p-6 text-center">
                  {t4.utmNotFound}
                </div>
              )}
            </div>
            <div className="flex h-full w-full flex-col gap-6 rounded-2xl bg-white p-6">
              <p className="font-semibold text-black-base text-lg">
                {t4.history}
                <span className="ml-2 rounded-md border border-gray-200 px-[6px] py-[2px] font-medium text-black-base text-xs">
                  {rows ? rows?.length : 0} {t4.results}
                </span>
              </p>
              {showLeadActivities && showLeadActivities.length > 0 ? (
                <Table columns={columns} rows={rows || []} />
              ) : (
                <div className="w-full items-center justify-center p-6 text-center">
                  {t4.historyNotFound}
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    )
  },
)
