import type { MessageWithContentsAndMetricsSchema } from '@clickmax/hermes-sdk'
import { Dropdown } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { cn } from '@/shared/lib/classnames'
import {
  openDeleteMessageModal,
  openDuplicateMessageModal,
  openMessageMetricsModal,
} from '@/store/modals/open-modals'
import { WorkflowType } from '@/utils/workflow'

type MessageMetricsProps = {
  quantity?: number
  percentage?: string
  onClick?: () => void
}

function MessageMetrics({ quantity, percentage, onClick }: MessageMetricsProps) {
  return (
    <button type="button" onClick={onClick} className="flex cursor-pointer flex-col">
      <span className="font-inter font-semibold text-[#1F2123] text-base leading-[150%] hover:text-[#03A0F0]">
        {quantity ?? '-'}
      </span>
      {percentage && (
        <span className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
          {quantity && quantity > 0 ? percentage : '0%'}
        </span>
      )}
    </button>
  )
}

export type MessageRow = {
  item: JSX.Element
  className?: string
}[]

const calculateDaysAgo = (date: string) => {
  const today = new Date()
  const lastModified = new Date(date)
  const differenceInTime = today.getTime() - lastModified.getTime()
  const differenceInDays = Math.floor(differenceInTime / (1000 * 3600 * 24))
  return differenceInDays
}

const calculatePercentage = (value?: number, totalSent?: number): string => {
  if (!value || !totalSent || totalSent <= 0) return '0%'
  const percentage = (value / totalSent) * 100
  return `${percentage.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`
}

export function useMessageRows(
  messages: MessageWithContentsAndMetricsSchema[] | undefined,
): MessageRow[] | undefined {
  const { t: translations } = useTranslation()
  const t = translations('Messages.Body', {
    returnObjects: true,
  })
  const tTable = translations('Messages.Table', {
    returnObjects: true,
  })
  const { orgSlug } = useRouterHook()

  const statusSchemes = {
    draft: {
      label: tTable.Status.draft,
      bg: '#F4F5F5',
      text: '#1F2123',
    },
    scheduled: {
      label: tTable.Status.scheduled,
      bg: '#B4E7FF',
      text: '#065BA5',
    },
    sent: {
      label: tTable.Status.sent,
      bg: '#E1FFC4',
      text: '#679300',
    },
  } as const

  function getStatusScheme(status: string) {
    return statusSchemes[status as keyof typeof statusSchemes] || statusSchemes.draft
  }

  function menu(message: MessageWithContentsAndMetricsSchema) {
    return [
      {
        id: 'menu-edit',
        href:
          message.platform === 'email'
            ? `/${orgSlug}/creator/messages/edit/email/${message.id}/`
            : `/${orgSlug}/creator/messages/edit/whatsapp/${message.id}/`,
        label: t.edit,
        icon: IconsAtoms.Edit,
        close: true,
      },
      {
        id: 'menu-duplicate',
        action: () => {
          void openDuplicateMessageModal(message.id, message.name || 'N/A')
        },
        label: t.duplicate,
        icon: IconsAtoms.CopyDuplicate,
        close: true,
      },
      {
        id: 'menu-delete',
        action: () => {
          void openDeleteMessageModal(message.id, message.name || 'N/A')
        },
        label: t.delete,
        icon: IconsAtoms.Delete,
        danger: true,
        close: true,
      },
    ]
  }

  return messages?.map((message) => {
    const recipients = message.metrics?.sentCount
    const opened = message.metrics?.openCount
    const clicked = message.metrics?.clickCount

    return [
      {
        item: (
          <div className="flex w-full min-w-[580px] items-center justify-between">
            <div className="flex items-center justify-center gap-4">
              {message.platform && WorkflowType[message.platform]}
              <div className="flex w-full flex-col items-start gap-1">
                <span className="font-inter font-semibold text-[#1F2123] text-base leading-tight">
                  {message.name}
                </span>
                {message.lastSentAt && (
                  <span className="font-inter font-normal text-[#989EA4] text-xs leading-tight">
                    {tTable.lastSentAtData.replace(
                      '{date}',
                      calculateDaysAgo(message.lastSentAt).toLocaleString(),
                    )}
                  </span>
                )}
              </div>
            </div>

            <Dropdown.Root>
              <Dropdown.Trigger>
                <div className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
                  <IconsAtoms.Dots className="h-4 w-4 stroke-[#1f2123]" />
                </div>
              </Dropdown.Trigger>
              <Dropdown.Portal>
                <Dropdown.Content
                  arrowPadding={500}
                  side="left"
                  sideOffset={5}
                  className="z-30 flex min-w-[250px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
                >
                  {menu(message).map((item) => {
                    const Component = item.href ? 'a' : 'button'

                    const options = {
                      href: item.href || null,
                    }

                    return (
                      <Dropdown.Item
                        key={item.id}
                        className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                        onSelect={(e) => {
                          if (item.action) {
                            e.preventDefault()
                            void item.action()
                          }
                        }}
                        asChild
                      >
                        <Component
                          {...Object.fromEntries(
                            Object.entries(options).filter(([_, value]) => value !== null),
                          )}
                        >
                          <div className="flex h-6 w-6 items-center justify-center">
                            <item.icon
                              className={cn('h-4 w-4 stroke-[#697077]', {
                                'stroke-[#C5004C]': item.danger,
                              })}
                            />
                          </div>
                          <span
                            className={cn('flex-1 text-left font-inter text-[#697077] text-sm', {
                              'text-[#C5004C]': item.danger,
                            })}
                          >
                            {item.label}
                          </span>
                        </Component>
                      </Dropdown.Item>
                    )
                  })}
                  <Dropdown.Arrow className="fill-white" />
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>
          </div>
        ),
        className:
          'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
        noLink: true,
      },
      {
        item: (
          <MessageMetrics
            onClick={() => openMessageMetricsModal('recipients', message.id, message.name)}
            quantity={recipients}
            percentage={calculatePercentage(recipients, recipients)}
          />
        ),
        className: 'w-[140px] min-w-[140px] sm:rounded-l-[4px]',
      },
      {
        item: (
          <MessageMetrics
            onClick={() => openMessageMetricsModal('opened', message.id, message.name)}
            quantity={opened}
            percentage={calculatePercentage(opened, recipients)}
          />
        ),
        className: 'w-[140px] min-w-[140px] sm:rounded-l-[4px]',
      },
      {
        item: (
          <MessageMetrics
            onClick={() => openMessageMetricsModal('clicked', message.id, message.name)}
            quantity={clicked}
            percentage={calculatePercentage(clicked, recipients)}
          />
        ),
        className: 'w-[140px] min-w-[140px] sm:rounded-l-[4px]',
      },
      {
        item: (
          <div
            className="flex w-fit rounded-[999px] px-3 py-2 text-center font-inter font-medium text-[10px] leading-none"
            style={{
              backgroundColor: getStatusScheme(message.metrics?.status || 'draft').bg,
              color: getStatusScheme(message.metrics?.status || 'draft').text,
            }}
          >
            {getStatusScheme(message.metrics?.status || 'draft').label}
          </div>
        ),
        className: 'w-[140px] min-w-[140px]',
      },
    ]
  })
}
