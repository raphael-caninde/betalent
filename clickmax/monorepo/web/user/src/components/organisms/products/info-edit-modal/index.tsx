import { Button, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/components/atoms/checkbox'
import { useSheet } from '@/hook/use-sheet'

export const InfoProductModal = NiceModal.create(() => {
  const { visible, close, resolve } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('EditProduct', {
    returnObjects: true,
  })

  const [isCheck, setIsCheck] = useState(false)

  const handleClose = () => {
    resolve(false)
    close()
  }

  const confirmProduct = () => {
    resolve(true)
    close()
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="min-w-[901px]">
          <div className="flex min-h-[364px] w-full justify-between">
            <p className="font-semibold text-[22px] text-black-base">{t.InfoModal.title}</p>
            <div className="flex w-full max-w-[520px] flex-col justify-between">
              <div className="flex w-full flex-col gap-8">
                <p className="font-semibold text-base text-black-base">{t.InfoModal.description}</p>
              </div>
              <div className="flex flex-col gap-7">
                <hr />
                <div className="flex w-full items-center justify-between">
                  <div className="flex w-full max-w-[295px] gap-2">
                    <Checkbox
                      id="checkTerms"
                      checked={isCheck}
                      onCheckedChange={(checked) => setIsCheck(checked === true)}
                    />
                    <Label
                      htmlFor="checkTerms"
                      className="cursor-pointer font-medium text-black-base text-xs"
                    >
                      {t.InfoModal.terms}
                    </Label>
                  </div>
                  <Modal.Action>
                    <Button
                      size="large"
                      onClick={() => void confirmProduct()}
                      className="min-w-[166px]"
                      disabled={!isCheck}
                    >
                      {t.InfoModal.confirm}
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
