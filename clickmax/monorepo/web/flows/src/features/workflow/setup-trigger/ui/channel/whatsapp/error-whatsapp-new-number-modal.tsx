import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useGetUserQuery } from '@/entities/user/model/use-get-profile-query'
import { hermesRepository } from '@/shared/api/hermes-repository'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { CloseButton } from '@/shared/ui/close-button'
import { X } from '@/shared/ui/icons'
import { appToast } from '@/shared/ui/toast'

export const ErrorWhatsappNewNumberModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t } = useLocalTranslation(
    'workflowFeatures.setupTrigger.channel.whatsapp.newNumberModalError',
  )
  const { t: tBusiness } = useLocalTranslation(
    'workflowFeatures.setupTrigger.channel.whatsapp.newNumberModalBusiness',
  )
  const { data: user } = useGetUserQuery()
  const { useRegisterWhatsappBusinessPlan } = hermesRepository
  const { mutateAsync, isPending } = useRegisterWhatsappBusinessPlan()

  const platformBaseUrl = import.meta.env.VITE_USER_BASE_URL

  const handleBuyMachine = () => {
    window.open(`${platformBaseUrl}/profile/packages`, '_blank')
  }

  async function handleActivate() {
    try {
      await mutateAsync()
      appToast.success({
        title: tBusiness('Toast.Success.title'),
        description: '',
      })
      close()
    } catch (_error) {
      appToast.error({
        title: tBusiness('Toast.Error.title'),
        description: '',
      })
    }
  }

  const isBusiness = user?.access?.mainPlanType === 'business'

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={close} />
        <Modal.Content className="!w-full max-w-[640px] items-start bg-[#F8F9FA] [&>div]:px-0 [&>div]:pb-0">
          <CloseButton icon={X} className="-top-10 right-0" onClick={close} />
          <div className="flex w-full flex-col gap-4 px-6 pb-6">
            <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-2xl text-[#262626]">
              {isBusiness ? tBusiness('title') : t('title')}
            </Modal.Title>
            <hr />
          </div>

          <div className="flex w-full flex-col gap-6 px-6 py-6">
            <div className="flex w-full flex-col items-center gap-3 rounded-2xl">
              <p className="font-semibold text-black-base text-lg">
                {isBusiness ? tBusiness('description') : t('description')}
              </p>
            </div>

            <div className="flex w-full justify-end gap-4">
              {isBusiness ? (
                <Button
                  type="button"
                  variant="solid"
                  className="p-4"
                  onClick={handleActivate}
                  isLoading={isPending}
                >
                  {tBusiness('button')}
                </Button>
              ) : (
                <Button type="button" variant="solid" className="p-4" onClick={handleBuyMachine}>
                  {t('button')}
                </Button>
              )}
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
