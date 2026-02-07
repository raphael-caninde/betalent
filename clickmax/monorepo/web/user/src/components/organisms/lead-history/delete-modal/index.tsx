import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useRemoveTagFromLeadsMutation } from '@/services/crm/use-crm-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

export const DeleteTagFromLeadsModal = NiceModal.create(
  ({ leadId, tagId }: { leadId: string; tagId: string }) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('LeadHistory.Body.Modal.Delete', {
      returnObjects: true,
    })

    const errorMessages = translations('Error', {
      returnObjects: true,
    })

    const { mutateAsync: removeTagFromLeads, isPending } = useRemoveTagFromLeadsMutation()

    const handleClose = () => close()

    const deleteTag = async () => {
      const removeTagFromLeadsBody = {
        leadIds: [leadId],
      }

      await removeTagFromLeads(
        {
          tagId: tagId,
          removeTagFromLeadsBody,
        },
        {
          onSuccess: () => {
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })
            handleClose()
          },
          onError: (error) => {
            if ((error as any)?.code === '23503') {
              appToast.error({
                title: 'error',
                description: errorMessages.Codes.FORBIDDEN_DELETE,
              })
            }
          },
        },
      )
    }

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <div>
              <Icons.Dump />
            </div>
            <Modal.Title>{t.title}</Modal.Title>
            <Modal.Description>{t.subtitle}</Modal.Description>
            <div className="mt-8 flex justify-between gap-4">
              <Modal.Cancel>
                <Button
                  onClick={handleClose}
                  className="w-full min-w-[160px] max-w-[160px]"
                  size="large"
                  variant="outlined"
                >
                  {t.cancel}
                </Button>
              </Modal.Cancel>
              <Modal.Action>
                <Button
                  size="large"
                  className={cn('w-full min-w-[160px] max-w-[160px]')}
                  colorScheme="red"
                  disabled={isPending}
                  isLoading={isPending}
                  onClick={deleteTag}
                >
                  {t.delete}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
