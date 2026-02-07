import { Badge, Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { Icons, NewPopover, Tooltip, TooltipIcon } from '@/components/atoms'
import {
  canArchive,
  canDeleteFlow,
  canEditFlow,
  canPause,
  canTemplateFlow,
  getWorkflowType,
  isLockedFlow,
  WorkflowType,
} from '@/utils/workflow'
import { globalActions, globalStore } from '@/store'
import Link from 'next/link'
import { Modals } from '@/constants'
import { useParams, useRouter } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'

const statusColorScheme = {
  active: 'green',
  draft: 'gray',
  scheduled: 'green',
  closed: 'gray',
  archived: 'red',
}

const calculateDaysAgo = (date) => {
  const today = new Date()
  const lastModified = new Date(date)
  const differenceInTime = today - lastModified
  const differenceInDays = Math.floor(differenceInTime / (1000 * 3600 * 24))
  return differenceInDays
}

const TriggerEvents = {
  'crm.tag.lead.apply.v1': 'TypeContent.tagLeadApply',
  'crm.tag.lead.remove.v1': 'TypeContent.tagLeadRemove',
  'crm.lead.created.v1': 'TypeContent.leadCreated',
  'crm.lead.captured.v1': 'TypeContent.leadCaptured',
  'checkout.page.access.v1': 'TypeContent.pageAccess',
  'checkout.subscription.created.v1': 'TypeContent.subscriptionCreated',
  'checkout.transaction.paid.v1': 'TypeContent.transactionPaid',
  'checkout.transaction.created.v1': 'TypeContent.transactionCreated',
  'checkout.boleto.generated.v1': 'TypeContent.boletoGenerated',
  'checkout.chargeback.requested.v1': 'TypeContent.chargebackRequested',
  'checkout.pix.generated.v1': 'TypeContent.pixGenerated',
  'checkout.refund.requested.v1': 'TypeContent.refundRequested',
  'checkout.subscription.canceled.v1': 'TypeContent.subscriptionCanceled',
  'checkout.subscription.card.changed.v1': 'TypeContent.subscriptionCardChanged',
  'cart.abandonment.v1': 'TypeContent.cartAbandonment',
  'pix.expired.v1': 'TypeContent.pixExpired',
  'trial.expired.v1': 'TypeContent.trialExpired',
  'overdue.boleto.v1': 'TypeContent.overdueBoleto',
  'card.refused.v1': 'TypeContent.cardRefused',
  'checkout.attempt.v1': 'TypeContent.attemptPayment',
}

const phoneExp = /^(\d{2})(\d{2})(\d+)$/

export function useAutomationRows ({ automation }) {
  const { projectSlug } = useParams()
  const router = useRouter()

  const t = useTranslations('Automations.Body')
  const tTable = useTranslations('Automations.Table')

  const {
    user: { profile },
    whatsAppMessage: {
      listInstances,
      showPhoneInstances,
    }
  } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.whatsAppMessage.listInstances()
    globalActions.whatsAppMessage.showPhoneInstances()
  }, [])

  function reconnectNumber (lostChat) {
    const instances = listInstances.data ?? []

    if (!instances.length) {
      return globalActions.modal.open({ id: Modals.INSTANCE_REQUIRED_MODAL })
    }

    const allocations = showPhoneInstances.data ?? []
    if (instances.length !== allocations.length) {
      return globalActions.modal.open({
        id: Modals.CONFIG_WHATSAPP,
        info: {
          lostChat,
          allocations,
          onConnected: () => globalActions.workflow.refetch(true)
        }
      })
    }

    globalActions.toast.open({
      type: 'error',
      title: t('Toast.titleMaxInstances'),
      description: t('Toast.descriptionMaxInstances'),
    })
  }

  const Options = [
    {
      id: 'edit',
      name: t('editLabel'),
      icon: (
        <Icons.Edit
          height={20}
          width={20}
          className="stroke-heading pointer-events-none"
        />
      ),
      action: item =>
        router.push(`/projects/${projectSlug}/automations/${item.id}/editor`),
      show: flow => canEditFlow(flow.mode),
    },
    {
      id: 'view',
      name: t('viewLabel'),
      icon: (
        <Icons.Eye
          height={20}
          width={20}
          stroke="currentColor"
          className="stroke-heading pointer-events-none"
        />
      ),
      action: item =>
        router.push(`/projects/${projectSlug}/automations/${item.id}/editor`),
      show: flow => !canEditFlow(flow.mode),
    },
    {
      id: 'duplicate',
      name: t('duplicateLabel'),
      icon: (
        <Icons.CopyDuplicate
          height={20}
          width={20}
          stroke="#363940"
          className="stroke-heading pointer-events-none"
        />
      ),
      action: flow => openDuplicateFlowModal(flow.id),
      show: () => true,
    },
    {
      id: 'share',
      name: t('shareLabel'),
      icon: (
        <Icons.Share2
          height={20}
          width={20}
          className="stroke-heading pointer-events-none"
        />
      ),
      action: item => shareWorkflow(item),
      show: item => !item?.importedId,
    },
    {
      id: 'template',
      name: t('templateLabel'),
      icon: (
        <Icons.SaveEdit
          height={20}
          width={20}
          className="stroke-heading pointer-events-none"
        />
      ),
      action: (flow) => {
        globalActions.templateWorkflow.setFlow(flow)
        globalActions.modal.open({
          id: Modals.SAVE_TEMPLATE_AUTOMATIONS,
          info: { flowId: flow.id, name: flow.name },
        })
      },
      show: flow => canTemplateFlow(flow.mode) &&
        !!profile?.template &&
        !flow?.importedId &&
        isLockedFlow(flow.modeMeta)
      ,
    },
    {
      id: 'delete',
      name: t('deleteLabel'),
      icon: (
        <Icons.Delete
          height={20}
          width={20}
          className="stroke-heading pointer-events-none"
        />
      ),
      action: flow =>
        globalActions.modal.open({
          id: Modals.DELETE_AUTOMATIONS,
          info: { flowId: flow.id, name: flow.name },
        }),
      show: flow => canDeleteFlow(flow.mode),
    },
    {
      id: 'pause',
      name: t('pauseLabel'),
      icon: (
        <Icons.Pause
          height={20}
          width={20}
          className="stroke-heading pointer-events-none"
        />
      ),
      action: flow =>
        globalActions.modal.open({
          id: Modals.PAUSE_MODAL,
          info: { flowId: flow.id, name: flow.name },
        }),
      show: flow => canPause(flow.mode),
    },
    {
      id: 'archive',
      name: t('archiveLabel'),
      icon: (
        <Icons.Archive
          height={20}
          width={20}
          className="stroke-heading pointer-events-none"
        />
      ),
      action: flow =>
        globalActions.modal.open({
          id: Modals.ARCHIVE_MODAL,
          info: { flowId: flow.id, name: flow.name },
        }),
      show: flow => canArchive(flow.mode),
    },
    {
      id: 'restore',
      name: t('restore'),
      icon: null,
      action: flow => router.push(`/projects/${projectSlug}/automations/${flow.id}/restore`),
      show: flow => isLockedFlow(flow.modeMeta),
    }
  ]

  function shareWorkflow (list) {
    globalActions.shareWorkflow.setFlow(list)
    globalActions.modal.open({ id: Modals.SHARE_AUTOMATIONS })
  }

  function openDuplicateFlowModal (flowId) {
    globalActions.modal.open({
      id: Modals.DUPLICATE_AUTOMATIONS,
      info: { id: flowId },
    })
  }

  function getTriggerDescription (startStep) {
    if (!startStep) return t('noTrigger')

    if (startStep.input?.type === 'event') return tTable(TriggerEvents[startStep.triggerEvent])

    if (startStep.input?.listId) {
      return !startStep.input.date
        ? t('manualList')
        : t('scheduledList', { date: new Date(startStep.input.date).toLocaleString() })
    }

    return t('chatStart')
  }

  return automation.map(flow => ({
    id: flow.id,
    columns: [
      {
        key: 'summary',
        item: (
          <div className="flex flex-col w-full max-w-[320px] gap-6 pr-5">
            <div className="flex flex-row gap-3 items-center">
              <Badge colorScheme={statusColorScheme[flow.mode]}>
                {t(`Status.${flow.mode}`)}
              </Badge>

              {isLockedFlow(flow.modeMeta)
                ? <Badge colorScheme='red'>{t('StatusMeta.locked')}</Badge>
                : null}

              <p className="text-gray-500 text-[9px] font-semibold leading-tight tracking-tight uppercase max-w-[150px] whitespace-nowrap">
                {tTable.rich('lastEdition', {
                  tag: () => <span>{calculateDaysAgo(flow.updatedAt)}</span>,
                })}
              </p>
            </div>
            <Tooltip
              message={flow.name}
              side="bottom"
              className="text-heading text-lg font-semibold font-manrope leading-snug min-w-0 !w-auto truncate"
            >
              {flow.name}
            </Tooltip>
          </div>
        ),
      },
      {
        key: 'trigger',
        item: (
          <div className="flex flex-col min-w-[180px] max-w-[300px] gap-6 px-5 border-l border-details-line">
            <p className="text-[#60666d] text-[9px] font-semibold font-manrope uppercase">
              {tTable('trigger')}
            </p>
            <div className="flex flex-row gap-2 items-center">
              {flow.startStep
                ? WorkflowType[getWorkflowType(flow.startStep)]
                : ''}
              <p className="text-subtitle text-xs font-medium font-manrope max-w-[300px] truncate">
                {getTriggerDescription(flow.startStep)}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'executions',
        item: (
          <div className="flex flex-col w-full max-w-[100px] gap-6 px-5 border-l border-details-line">
            <p className="text-[#60666d] text-[9px] font-semibold font-manrope uppercase">
              {tTable('executions')}
            </p>
            <div className="flex flex-row gap-2">
              <p className="text-subtitle text-xs font-medium font-manrope">
                {flow.instancesCount ? flow.instancesCount : 'N/A'}
              </p>
            </div>
          </div>
        ),
      },
      { key: 'spacer', item: <div className="flex-1" /> },
      {
        key: 'cloning',
        item: (
          <div className="flex items-center justify-end gap-6 invisible group-hover/row:visible">
            {!flow?.importedId && (
              <button onClick={() => shareWorkflow(flow)}>
                <TooltipIcon title={t('share')}>
                  <Icons.Share2
                    width={20}
                    height={20}
                    className="stroke-subtitle pointer-events-none"
                  />
                </TooltipIcon>
              </button>
            )}

            <button onClick={() => openDuplicateFlowModal(flow.id)}>
              <TooltipIcon title={t('duplicate')}>
                <Icons.CopyDuplicate
                  height={20}
                  width={20}
                  className="stroke-subtitle pointer-events-none"
                />
              </TooltipIcon>
            </button>
          </div>
        ),
      },
      {
        key: 'editting',
        item: (
          <div className="pl-6">
            {isLockedFlow(flow.modeMeta) && flow.modeMeta.lostChat
              ? <button
                  onClick={() => reconnectNumber(flow.modeMeta.lostChat.replace(phoneExp, '+$1 ($2) $3'))}
                  className="flex gap-2 items-center px-2 h-[32px] bg-white rounded-[32px] shadow border border-red-600 text-red-600 text-sm font-semibold font-manrope leading-tight"
                >
                  <Icons.WhatsappRounded width={16} height={16} className='pointer-events-none' />
                  {t('reconnect')}
                </button>
              : <Link
                  passHref
                  href={`/projects/${projectSlug}/automations/${flow.id}/editor`}
                >
                  <button className="min-w-[114px] px-2 h-[32px] bg-white rounded-[32px] shadow border border-details-outline text-heading text-sm font-semibold font-manrope leading-tight">
                    <TooltipIcon
                      title={t(canEditFlow(flow.mode) ? 'edit' : 'view')}
                    >
                      {t(canEditFlow(flow.mode) ? 'editLabel' : 'viewLabel')}
                    </TooltipIcon>
                  </button>
                </Link>}
          </div>
        ),
      },
      {
        key: 'actions',
        item: (
          <div className="w-auto pl-1">
            <NewPopover.Root>
              <NewPopover.Trigger>
                <Button
                  type="button"
                  className="flex items-center justify-center gap-4 h-[42px] rounded-[32px] bg-white"
                >
                  <Icons.Dots
                    height={20}
                    width={20}
                    className="stroke-subtitle pointer-events-none"
                  />
                </Button>
              </NewPopover.Trigger>
              <NewPopover.Content align="end" className="max-w-[250px]">
                <ul className="flex flex-col w-full items-start rounded-2xl">
                  {Options.filter(item => !!item.show(flow)).map(item => (
                    <li
                      key={item.id}
                      onClick={() => item.action(flow)}
                      className="flex h-14 py-4 px-5 items-center gap-6 self-stretch rounded-2xl bg-white hover:bg-gray-100 transition-colors ease-out duration-300 cursor-pointer"
                    >
                      {item.icon}
                      <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                        {item.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </NewPopover.Content>
            </NewPopover.Root>
          </div>
        ),
      },
    ],
  }))
}
