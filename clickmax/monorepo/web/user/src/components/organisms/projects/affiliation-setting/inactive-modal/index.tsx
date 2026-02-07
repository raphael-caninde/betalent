import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/components/atoms/checkbox'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useHandleConfigActivationMutation } from '@/services/affiliates/use-affiliates-mutation'
import { appToast } from '@/shared/ui/toast'

export const InactiveAffiliationModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('AffiliatesSettings.AlertModal', {
    returnObjects: true,
  })

  const [acceptTerms, setAcceptTerms] = useState<boolean | 'indeterminate'>(false)

  const { projectId } = useRouterHook()

  const { mutateAsync: inactiveConfig, isPending } = useHandleConfigActivationMutation()

  const handleConfigActivation = async () => {
    await inactiveConfig(
      {
        isActive: false,
        projectId,
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
          close()
        },
      },
    )
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="w-full max-w-[512px] gap-6">
          <img src="/images/affiliates/alert.png" alt="alert" className="min-w-[200px]" />
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description className="max-w-[352px] font-medium text-gray-500 text-sm">
            {t.description}
          </Modal.Description>
          <div className="flex w-full justify-center gap-4">
            <Checkbox
              checked={acceptTerms}
              onCheckedChange={(checked) => setAcceptTerms(checked)}
            />
            <p className="max-w-[252px] font-medium text-black-base text-xs">{t.terms}</p>
          </div>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button onClick={close} className="min-w-[197px]" size="large" variant="outlined">
                {t.cancel}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size="large"
                className={'min-w-[197px]'}
                colorScheme="red"
                isLoading={isPending}
                disabled={!acceptTerms || isPending}
                onClick={handleConfigActivation}
              >
                {t.inactive}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
