import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { hermesRepository } from '@/repository/hermes-repository'
import { useUserQuery } from '@/services/user/use-user-query'
import { appToast } from '@/shared/ui/toast'

export const NoInstanceAvailableModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const { orgSlug } = useRouterHook()
  const { data: user } = useUserQuery()
  const { useRegisterWhatsappBusinessPlan } = hermesRepository
  const { mutateAsync, isPending } = useRegisterWhatsappBusinessPlan()

  const t = translations('ConfigWhatsApp.Body.NoInstanceAvailableModal', { returnObjects: true })
  const tBusiness = translations('ConfigWhatsApp.Body.NoInstanceAvailableBusinessModal', {
    returnObjects: true,
  })
  const isBusiness = user?.access?.mainPlanType === 'business'

  async function handleActivate() {
    try {
      await mutateAsync()
      appToast.success({
        title: tBusiness.Toast.Success.title,
        description: '',
      })
      close()
    } catch (error: any) {
      appToast.error({
        title: tBusiness.Toast.Error.title,
        description: error.message,
      })
    }
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={close} />
        <Modal.Content className="max-h-[95vh] w-full max-w-[640px] overflow-y-scroll p-0 [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-full flex-col gap-4 p-6">
            <button type="button" onClick={close} className="self-end">
              <Icons.Close />
            </button>

            <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-3xl text-[#262626]">
              {isBusiness ? tBusiness.title : t.title}
            </Modal.Title>
            <hr />
          </div>

          <div className="flex w-full flex-col gap-6 px-6 pb-6">
            <div className="flex w-full flex-col items-center gap-3 rounded-2xl">
              <p className="font-semibold text-black-base text-lg">
                {isBusiness ? tBusiness.description : t.description}
              </p>
            </div>

            <div className="flex w-full justify-end gap-4">
              {isBusiness ? (
                <Button
                  variant="solid"
                  className="p-4"
                  onClick={handleActivate}
                  isLoading={isPending}
                >
                  {tBusiness.button}
                </Button>
              ) : (
                <Button asChild variant="solid" className="p-4">
                  <Link to={`/${orgSlug}/settings/profile/packages`} target="_black">
                    {t.button}
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
