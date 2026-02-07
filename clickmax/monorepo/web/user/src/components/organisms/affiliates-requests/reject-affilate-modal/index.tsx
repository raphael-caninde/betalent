import type { GetPendingRequests2xxDataItem } from '@clickmax/affiliates-sdk'
import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useUpdateApprovalStatusMutation } from '@/services/affiliates/use-affiliates-mutation'
import { appToast } from '@/shared/ui/toast'

export const RejectAffiliateModal = NiceModal.create(
  ({ affiliate }: { affiliate: GetPendingRequests2xxDataItem }) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('AffiliatesRequests', { returnObjects: true })

    const { mutateAsync: updateApprovalStatus, isPending } = useUpdateApprovalStatusMutation()

    const rejectAffiliate = async () => {
      await updateApprovalStatus(
        {
          affiliateId: affiliate?.affiliateId,
          newStatus: 'refused',
          projectId: affiliate?.projectId,
        },
        {
          onSuccess: () => {
            appToast.success({
              title: t.Toast.titleReject,
              description: t.Toast.subtitleReject,
            })
            close()
          },
        },
      )

      close()
    }

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <div>
              <Icons.Dump />
            </div>
            <Modal.Title>{t.modal.titleReject}</Modal.Title>
            <Modal.Description>{t.modal.subtitleReject}</Modal.Description>
            <div className="mt-8 flex justify-between gap-4">
              <Modal.Cancel>
                <Button
                  onClick={close}
                  className="w-full min-w-[160px] max-w-[160px]"
                  size="large"
                  variant="outlined"
                >
                  {t.modal.cancel}
                </Button>
              </Modal.Cancel>
              <Modal.Action>
                <Button
                  size="large"
                  className="w-full min-w-[160px] max-w-[160px]"
                  colorScheme="red"
                  disabled={isPending}
                  isLoading={isPending}
                  onClick={() => void rejectAffiliate()}
                >
                  {t.modal.reject}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
