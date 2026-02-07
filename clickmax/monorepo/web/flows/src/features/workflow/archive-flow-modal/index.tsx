import { Button, Input, Label, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useEffect } from 'react'
import { Trans } from 'react-i18next'
import { useArchiveWorkflowMutation } from '@/entities/workflow/model/hooks/use-archive-workflow-mutation'
import { useConfirmationInput } from '@/entities/workflow/model/hooks/use-confirmation-input'
import { cn } from '@/shared/lib/classnames'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ArchiveDisableIcon } from '@/shared/ui/icons'

export interface ArchiveFlowModalProps {
  flowId: string
  flowName: string
}

export const ArchiveFlowModal = NiceModal.create(({ flowId, flowName }: ArchiveFlowModalProps) => {
  const { t } = useLocalTranslation('workflowFeatures.archiveFlowModal')
  const { visible, remove } = useModal()
  const { display, isValid, setInput } = useConfirmationInput(flowName)
  const { mutateAsync, isPending, isSuccess } = useArchiveWorkflowMutation()

  useEffect(() => {
    if (isSuccess) remove()
  }, [isSuccess, remove])

  async function archiveFlow() {
    await mutateAsync(flowId)
  }

  return (
    <Modal.Root open={visible} onOpenChange={remove}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <ArchiveDisableIcon className="text-black-base" />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description>{t('description')}</Modal.Description>
          <div className="mt-8 w-full">
            <Modal.Description asChild>
              <Label htmlFor="name">
                <Trans
                  t={t}
                  i18nKey="label_Trans"
                  components={{
                    Display: (
                      <span className="whitespace-pre-wrap break-words font-bold text-sm leading-5" />
                    ),
                  }}
                  values={{ display }}
                />
              </Label>
            </Modal.Description>
            <Input.Field
              id="name"
              className="mt-4"
              placeholder={t('placeholder')}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button
                onClick={remove}
                className="w-full min-w-[160px] max-w-[160px]"
                size="large"
                variant="outlined"
              >
                {t('cancel')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size="large"
                className={cn('w-full min-w-[160px] max-w-[160px]', {
                  'hover:bg-gray-100': !isValid,
                })}
                colorScheme="red"
                disabled={!isValid}
                isLoading={isPending}
                onClick={() => void archiveFlow()}
              >
                {t('archive')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
