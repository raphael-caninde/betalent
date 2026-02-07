import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/components/atoms/checkbox'
import { useSheet } from '@/hook/use-sheet'
import { appToast } from '@/shared/ui/toast'

export const RequestModerationModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('AffiliatesSettings.RequestModeration', {
    returnObjects: true,
  })
  const t2 = translations('AffiliatesSettings.Body', {
    returnObjects: true,
  })

  const [isCheck, setIsCheck] = useState(false)

  const confirmProduct = async () => {
    close()
    appToast.success({
      title: t2.Toast.titleSuccess,
      description: t2.Toast.descriptionSuccess,
    })
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="min-w-[901px]">
          <div className="flex min-h-[364px] w-full justify-between">
            <p className="font-semibold text-[22px] text-black-base">{t.title}</p>
            <div className="flex w-full max-w-[520px] flex-col justify-between">
              <div className="flex w-full flex-col gap-8">
                <p className="font-semibold text-base text-black-base">{t.description}</p>
                <p className="font-medium text-black-base text-sm">{t.description2}</p>
              </div>
              <div className="flex flex-col gap-7">
                <hr />
                <div className="flex w-full items-center justify-between">
                  <div className="flex w-full max-w-[295px] gap-2">
                    <Checkbox
                      checked={isCheck}
                      onCheckedChange={(checked) => setIsCheck(checked as boolean)}
                    />
                    <p className="font-medium text-black-base text-xs">{t.terms}</p>
                  </div>
                  <Modal.Action>
                    <Button
                      size="large"
                      onClick={confirmProduct}
                      className="min-w-[166px]"
                      disabled={!isCheck}
                    >
                      {t.confirm}
                    </Button>
                  </Modal.Action>
                </div>
              </div>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
