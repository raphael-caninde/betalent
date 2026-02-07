import type { ListFlows2xxDataItem } from '@clickmax/flows-sdk'
import { Dropdown, Spinner } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useMakeFlowTemplateMutation } from '@/services/flows/use-flow-mutation'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { calculateDaysAgo, dayToString } from '@/shared/lib/date-helper'
import {
  openArchiveAutomationModal,
  openDeleteAutomationModal,
  openDuplicateAutomationModal,
  openEditAutomationTemplateModal,
  openShareFlowModal,
} from '@/store/modals/open-modals'
import { getWorkflowType, WorkflowType } from '@/utils/workflow'

export type AutomationRow = {
  item: JSX.Element
  className?: string
}[]

export function useAutomationRows(
  automation: ListFlows2xxDataItem[] | undefined,
): AutomationRow[] | undefined {
  const { t: translations } = useTranslation()
  const t = translations('Automations.Body', {
    returnObjects: true,
  })
  const tTable = translations('Automations.Table', {
    returnObjects: true,
  })
  const { orgSlug, projectSlug } = useRouterHook()
  const { mutateAsync, isPending } = useMakeFlowTemplateMutation()
  const { data: userData } = useUserQuery()

  function modeScheme(status: string): { label: string; bg: string; text: string } {
    switch (status) {
      case 'closed':
        return {
          label: t.Status.closed,
          bg: '#F4F5F5',
          text: '#989EA4',
        }
      case 'draft':
        return {
          label: t.Status.draft,
          bg: '#F4F5F5',
          text: '#1F2123',
        }
      case 'scheduled':
        return {
          label: t.Status.scheduled,
          bg: '#B4E7FF',
          text: '#065BA5',
        }
      case 'archived':
        return {
          label: t.Status.archived,
          bg: '#697077',
          text: '#F4F5F5',
        }
      case 'template':
        return {
          label: t.Status.template,
          bg: '#B4E7FF',
          text: '#065BA5',
        }
      default:
        return {
          label: t.Status.active,
          bg: '#E1FFC4',
          text: '#679300',
        }
    }
  }

  const TriggerEvents = {
    'crm.tag.lead.apply.v1': tTable.TypeContent.tagLeadApply,
    'crm.tag.lead.remove.v1': tTable.TypeContent.tagLeadRemove,
    'crm.lead.created.v1': tTable.TypeContent.leadCreated,
    'crm.lead.captured.v1': tTable.TypeContent.leadCaptured,
    'checkout.page.access.v1': tTable.TypeContent.pageAccess,
    'checkout.subscription.created.v1': tTable.TypeContent.subscriptionCreated,
    'checkout.transaction.paid.v1': tTable.TypeContent.transactionPaid,
    'checkout.transaction.created.v1': tTable.TypeContent.transactionCreated,
    'checkout.boleto.generated.v1': tTable.TypeContent.boletoGenerated,
    'checkout.chargeback.requested.v1': tTable.TypeContent.chargebackRequested,
    'checkout.pix.generated.v1': tTable.TypeContent.pixGenerated,
    'checkout.refund.requested.v1': tTable.TypeContent.refundRequested,
    'checkout.subscription.canceled.v1': tTable.TypeContent.subscriptionCanceled,
    'checkout.subscription.card.changed.v1': tTable.TypeContent.subscriptionCardChanged,
    'cart.abandonment.v1': tTable.TypeContent.cartAbandonment,
    'pix.expired.v1': tTable.TypeContent.pixExpired,
    'trial.expired.v1': tTable.TypeContent.trialExpired,
    'overdue.boleto.v1': tTable.TypeContent.overdueBoleto,
    'card.refused.v1': tTable.TypeContent.cardRefused,
  }

  function menu(flow: ListFlows2xxDataItem) {
    return [
      {
        id: 'menu-config',
        action: () => {
          void openEditAutomationTemplateModal(flow.id)
        },
        label: t.setting,
        icon: IconsAtoms.SettingsGear,
        close: true,
        show: userData?.profile.template,
      },
      {
        id: 'menu-edit',
        href: `/${orgSlug}/creator/automations/${projectSlug}/${flow.id}/editor`,
        label: t.edit,
        icon: IconsAtoms.Edit,
        close: true,
        show: true,
      },
      {
        id: 'menu-share',
        action: () => {
          void openShareFlowModal(flow.id)
        },
        label: t.share,
        icon: IconsAtoms.Share2,
        close: true,
        show: true,
      },
      {
        id: 'menu-duplicate',
        action: () => {
          void openDuplicateAutomationModal(flow.id, flow.name)
        },
        label: t.duplicate,
        icon: IconsAtoms.CopyDuplicate,
        close: true,
        show: true,
      },
      {
        id: 'menu-make-template',
        action: async () => {
          await mutateAsync(flow.id)
        },
        label: t.templateLabel,
        icon: IconsAtoms.Publish,
        close: true,
        show: userData?.profile.template,
      },
      {
        id: 'menu-archive',
        action: () => {
          void openArchiveAutomationModal(flow.id, flow.name || 'N/A')
        },
        label: t.archive,
        icon: IconsAtoms.Archive,
        danger: true,
        close: true,
        show: flow.mode === 'active' || flow.mode === 'template',
      },
      {
        id: 'menu-delete',
        action: () => {
          void openDeleteAutomationModal(flow.id, flow.name || 'N/A')
        },
        label: t.delete,
        icon: IconsAtoms.Delete,
        danger: true,
        close: true,
        show: flow.mode === 'draft',
      },
    ]
  }

  function getTriggerDescription(startStep: any) {
    if (!startStep) return t.noTrigger

    if (startStep.input?.type === 'event') {
      const triggerEvent = startStep.triggerEvent as keyof typeof TriggerEvents
      return TriggerEvents[triggerEvent]
    }

    if (startStep.input?.listId) {
      return !startStep.input.date
        ? t.manualList
        : t.scheduledList.replace('{date}', new Date(startStep.input.date).toLocaleString())
    }

    return t.chatStart
  }

  return automation?.map((flow) => {
    return [
      {
        item: (
          <div className="flex w-full items-center justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                {flow.startStep ? WorkflowType[getWorkflowType(flow.startStep)] : <></>}
                <span className="font-inter font-normal text-[#1F2123] text-xs leading-tight">
                  {getTriggerDescription(flow.startStep)}
                </span>
              </div>
              <span className="font-inter font-semibold text-[#1F2123] text-base leading-tight">
                {flow.name}
              </span>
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
                  {menu(flow).map((item) => {
                    const Component = item.href ? 'a' : 'button'

                    const options = {
                      href: item.href || null,
                    }

                    if (!item.show) {
                      return
                    }

                    return (
                      <Dropdown.Item
                        key={item.id}
                        className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                        onSelect={(e) => {
                          if (item.action && !isPending) {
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
                            {isPending && item.id === 'menu-make-template' ? (
                              <Spinner />
                            ) : (
                              <item.icon
                                className={cn('h-4 w-4 stroke-[#697077]', {
                                  'stroke-[#C5004C]': item.danger,
                                })}
                              />
                            )}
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
        item: <p className="text-left">{flow.instancesCount || 0}</p>,
        className: 'w-[140px] min-w-[140px] sm:rounded-l-[4px] pl-8',
      },
      {
        item: (
          <div className="flex flex-col gap-2">
            <span className="font-inter font-normal text-[#1F2123] text-sm leading-tight">
              {t.lastDays.replace('{date}', calculateDaysAgo(flow.createdAt).toLocaleString())}
            </span>
            <span className="font-inter font-normal text-[#989EA4] text-xs leading-tight">
              {dayToString(flow.createdAt)}
            </span>
          </div>
        ),
        className: 'w-[180px] min-w-[180px]',
      },
      {
        item: (
          <div className="flex flex-col gap-2">
            <span className="font-inter font-normal text-[#1F2123] text-sm leading-tight">
              {t.lastDays.replace('{date}', calculateDaysAgo(flow.updatedAt).toLocaleString())}
            </span>
            <span className="font-inter font-normal text-[#989EA4] text-xs leading-tight">
              {dayToString(flow.updatedAt)}
            </span>
          </div>
        ),
        className: 'w-[180px] min-w-[180px]',
      },
      {
        item: (
          <div
            className="flex w-fit rounded-[999px] px-3 py-2 text-center font-inter font-medium text-[10px] leading-none"
            style={{
              backgroundColor: modeScheme(flow.mode).bg,
              color: modeScheme(flow.mode).text,
            }}
          >
            {modeScheme(flow.mode).label}
          </div>
        ),
        className: 'w-[140px] min-w-[140px]',
      },
    ]
  })
}
