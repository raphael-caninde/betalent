import { Button, Modal, Skeleton } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { X } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TablePrimitive from '@/components/molecules/table'
import type { MessageMetricsType } from '@/constants/message-metrics'
import { useSheet } from '@/hook/use-sheet'
import { useGetMessageEngagementById } from '@/services/hermes/use-hermes-query'
import { cn } from '@/shared/lib/classnames'
import i18n from '@/shared/lib/i18n'
import { openCreateListByMetricModal } from '@/store/modals/open-modals'

interface MessageMetricsModalProps {
  metricName: MessageMetricsType
  messageId: string
  messageName?: string
}

export const MessageMetricsModal = NiceModal.create(
  ({ metricName, messageId, messageName }: MessageMetricsModalProps) => {
    const { t: translations } = useTranslation()
    const t = translations('Messages.MetricsModal', { returnObjects: true })

    const { visible, close } = useSheet()

    const [selectedTab, setSelectedTab] = useState<MessageMetricsType>(metricName)

    const { data, isLoading } = useGetMessageEngagementById(messageId)

    function formatDate(iso?: string) {
      if (!iso) return '-'
      const date = new Date(iso)
      return new Intl.DateTimeFormat(i18n.language || 'pt-BR').format(date)
    }

    function formatTime(iso?: string) {
      if (!iso) return '-'
      const date = new Date(iso)
      return new Intl.DateTimeFormat(i18n.language || 'pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(date)
    }

    const handleClose = () => close()

    const filtersButtons = data?.tabs
      ? Object.entries(data.tabs).map(([key, value]) => ({
          label: key as MessageMetricsType,
          leadsQuantity: value.count,
          onClick: () => setSelectedTab(key as MessageMetricsType),
        }))
      : []

    const columns = [
      {
        column: (
          <p className="text-left font-bold font-inter text-[#565C61] text-xs leading-[150%]">
            {t.Table.contact}
          </p>
        ),
      },
      {
        column: (
          <p className="text-left font-bold font-inter text-[#565C61] text-xs leading-[150%]">
            {t.Table.sentDate}
          </p>
        ),
      },
      {
        column: (
          <p className="text-left font-bold font-inter text-[#565C61] text-xs leading-[150%]">
            {t.Table.openedDate}
          </p>
        ),
      },
      {
        column: (
          <p className="text-left font-bold font-inter text-[#565C61] text-xs leading-[150%]">
            {t.Table.clickedDate}
          </p>
        ),
      },
    ]

    const rows = data?.tabs[selectedTab].contacts.map((contact) => {
      return [
        {
          item: (
            <div>
              <p className="font-inter font-normal text-[#1F2123] text-sm leading-[150%]">
                {contact.name}
              </p>
              <p className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
                {contact.email}
              </p>
            </div>
          ),
        },
        {
          item: (
            <div>
              <p className="font-inter font-normal text-[#1F2123] text-sm leading-[150%]">
                {formatDate(contact.sentAt)}
              </p>
              <p className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
                {formatTime(contact.sentAt)}
              </p>
            </div>
          ),
        },
        {
          item: (
            <div>
              <p className="font-inter font-normal text-[#1F2123] text-sm leading-[150%]">
                {formatDate(contact?.openedAt)}
              </p>
              <p className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
                {formatTime(contact?.openedAt)}
              </p>
            </div>
          ),
        },
        {
          item: (
            <div>
              <p className="font-inter font-normal text-[#1F2123] text-sm leading-[150%]">
                {formatDate(contact?.clickedAt)}
              </p>
              <p className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
                {formatTime(contact?.clickedAt)}
              </p>
            </div>
          ),
        },
      ]
    })

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay onClick={handleClose} />
          <Modal.Content className="flex max-h-[828px] min-h-[828px] w-full max-w-[80%] flex-col items-center justify-start xl:min-w-[1200px] xl:max-w-[1200px]">
            <Modal.Title className="mb-10 flex w-full items-center justify-between border-[#E6E6E6] border-b pb-10">
              <p className="-tracking-[0.5%] font-bold font-plus-jakarta-sans text-[32px] leading-[120%]">
                {t.title}
              </p>
              <X size={24} color="#989EA4" onClick={handleClose} className="cursor-pointer" />
            </Modal.Title>

            {isLoading ? (
              <div className="flex w-full flex-1 flex-col items-center justify-start">
                <Skeleton className="mb-6 flex h-14 w-full rounded-xl bg-[#00000005]" />
                <Skeleton className="flex w-full flex-1 rounded-2xl bg-[#00000005]" />
              </div>
            ) : (
              <div className="flex w-full flex-1 flex-col items-center justify-start">
                <div className="mb-6 flex w-full items-center overflow-x-auto rounded-xl bg-[#00000005] p-1">
                  {filtersButtons.map((button) => (
                    <button
                      key={button.label}
                      type="button"
                      onClick={button.onClick}
                      className={cn(
                        'flex max-h-12 min-h-12 w-full items-center justify-center gap-1 rounded-lg border border-transparent px-6 py-2',
                        {
                          'border-[#F0F0F3] bg-[#FAFAFA] shadow-box-shadow':
                            selectedTab === button.label,
                        },
                      )}
                    >
                      <span
                        className={cn(
                          'text-nowrap font-inter text-[#1F2123] text-sm leading-[150%]',
                          selectedTab === button.label ? 'font-bold' : 'font-medium',
                        )}
                      >
                        {t[button.label]}
                      </span>
                      <span className="font-inter font-normal text-[#1F2123] text-sm leading-[150%]">{`(${button.leadsQuantity})`}</span>
                    </button>
                  ))}
                </div>

                <div
                  className={cn(
                    'relative flex w-full flex-1 flex-col items-center rounded-2xl bg-[#0000000A] p-4',
                    data?.tabs[selectedTab].contacts.length === 0
                      ? 'justify-center'
                      : 'justify-start',
                  )}
                >
                  {data && data.tabs?.[selectedTab]?.count > 0 ? (
                    <>
                      <TablePrimitive columns={columns} rows={rows ?? []} />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 z-10 flex h-full w-full bg-gradient-to-b from-transparent via-white/70 to-white/80"
                      />

                      <div className="absolute right-4 bottom-4 left-4 z-20 flex flex-col items-center justify-center rounded-2xl border border-[#DEE0E2] bg-[#FAFAFA] py-10">
                        <p className="-tracking-[0.5px] mb-4 text-center font-bold font-plus-jakarta-sans text-2xl text-[#1F2123] leading-[120%]">
                          {translations(`Messages.MetricsModal.CreateSection.${selectedTab}Title`, {
                            count: data?.tabs[selectedTab].count,
                          })}
                        </p>

                        <p className="mb-4 text-center font-inter font-normal text-[#697077] text-sm leading-[150%]">
                          {t.CreateSection.description}
                        </p>

                        <Modal.Action>
                          <Button
                            size="large"
                            className={cn('w-full min-w-[250px] max-w-[250px]')}
                            isLoading={isLoading}
                            onClick={() =>
                              openCreateListByMetricModal(
                                selectedTab,
                                data?.tabs[selectedTab].count ?? 0,
                                messageId,
                                messageName,
                              )
                            }
                          >
                            {t.CreateSection.button}
                          </Button>
                        </Modal.Action>
                      </div>
                    </>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center">
                      <p className="-tracking-[0.5px] mb-4 text-center font-bold font-plus-jakarta-sans text-2xl text-[#1F2123] leading-[120%]">
                        {translations(
                          `Messages.MetricsModal.EmptyState.${selectedTab}Title` as any,
                        )}
                      </p>
                      <p className="mb-4 max-w-[600px] text-center font-inter font-normal text-[#697077] text-sm leading-[150%]">
                        {translations(
                          `Messages.MetricsModal.EmptyState.${selectedTab}Description` as any,
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
