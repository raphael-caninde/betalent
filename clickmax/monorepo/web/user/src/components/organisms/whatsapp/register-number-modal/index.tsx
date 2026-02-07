import type { GetAllocatedWhatsAppInstances2xxItem } from '@clickmax/hermes-sdk'
import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import type { AxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Spinner from '@/components/atoms/spinner'
import { useSheet } from '@/hook/use-sheet'
import {
  useListInstancesMutation,
  useWhatsappInstanceQRCodeMutation,
} from '@/services/hermes/use-hermes-mutation'
import { clearableDelay, Delay } from '@/shared/lib/delay'
import { appToast } from '@/shared/ui/toast'

const phoneConnectedQrCodeError = [
  'No idle instance available, try waiting a few seconds',
  'Phone is already connected',
]

const MAX_TRIES = 3
export interface RegisterNumberModalProps {
  allocatedList: GetAllocatedWhatsAppInstances2xxItem[]
  onConnected?(added: GetAllocatedWhatsAppInstances2xxItem): void
}

export const RegisterNumberModal = NiceModal.create(
  ({ allocatedList, onConnected }: RegisterNumberModalProps) => {
    const { close, visible } = useSheet()
    const { t: translations } = useTranslation()
    const t = translations('ConfigWhatsApp.Body.Modal', { returnObjects: true })
    const t2 = translations('ConfigWhatsApp.Body.Toast', { returnObjects: true })

    const instancesMutation = useListInstancesMutation()
    const whatsappInstance = useWhatsappInstanceQRCodeMutation()
    const [retries, setRetries] = useState(0)

    function closeSuccessfully(added: GetAllocatedWhatsAppInstances2xxItem) {
      close()
      appToast.success({
        title: t2.titleNewNumber,
        description: t2.descriptionNewNumber,
      })

      onConnected?.(added)
    }

    async function checkNewNumberAdded() {
      const allocations = await instancesMutation.mutateAsync()

      if ((allocations.length || 0) > allocatedList.length) {
        const newNumber = allocations.find((a) => !allocatedList.find((ia) => ia.id === a.id))

        if (newNumber) closeSuccessfully(newNumber)
      }
    }

    async function getQrCode() {
      try {
        await whatsappInstance.mutateAsync({ type: 'base64' })
        await checkNewNumberAdded()
      } catch (error) {
        const axiosErr = error as AxiosError<{ message: string }>
        const data = axiosErr.response?.data

        if (!data) return

        if (phoneConnectedQrCodeError.includes(data.message)) {
          await checkNewNumberAdded()
        } else {
          appToast.error({ title: 'Erro', description: t2.addNumberFailed })
        }
      }
    }

    useEffect(() => {
      void getQrCode()

      if (retries >= MAX_TRIES) return
      const clear = clearableDelay(() => setRetries((r) => r + 1), Delay.RefreshQRCode)

      return () => clear()
    }, [retries])

    function resetQrCode() {
      setRetries(0)
    }

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay onClick={close} />
          <Modal.Content className="flex w-full max-w-[1266px] gap-2 bg-slate-100 px-10 pt-10 pb-[64px]">
            <div className="flex w-full flex-col items-start gap-4">
              <Modal.Title className="-tracking-[0.48px] font-semibold text-2xl text-black-base leading-[120%]">
                {t.title}
              </Modal.Title>
              <div className="flex w-full items-center">
                <Icons.Warning className="text-[#FF0052]" />
                <Modal.Description className="px-4 text-gray-900 text-xl">
                  *{t.userAlert}*
                </Modal.Description>
              </div>
            </div>
            <div className="flex w-full gap-x-[116px] rounded-2xl bg-white px-20 py-[60px]">
              <div className="flex h-[288px] max-h-[288px] w-[295px] max-w-[295px] items-center justify-center">
                {whatsappInstance.isPending ? (
                  <Spinner className="h-20 w-20 fill-[#D4FF00]" />
                ) : retries < 3 && whatsappInstance.data ? (
                  <img
                    src={whatsappInstance.data}
                    width={295}
                    height={288}
                    alt="qrcode"
                    className={'flex max-h-[288px] max-w-[295px]'}
                  />
                ) : (
                  <div className="flex h-[249px] w-[255px] items-center justify-center">
                    <Button
                      className="flex items-center gap-2"
                      type="button"
                      onClick={() => resetQrCode()}
                    >
                      {t.generateQrCode}
                    </Button>
                  </div>
                )}
              </div>
              <ul className="flex flex-col gap-4">
                <li className="flex items-center">
                  <span className="mr-4 p-[10px] font-semibold text-base text-gray-900 leading-[150%]">
                    1
                  </span>
                  <p className="font-semibold text-gray-900 text-sm leading-[150%]">{t.step1}</p>
                </li>
                <li className="flex items-center">
                  <span className="mr-4 p-[10px] font-semibold text-base text-gray-900 leading-[150%]">
                    2
                  </span>
                  <p className="font-semibold text-gray-900 text-sm leading-[150%]">{t.step2}</p>
                </li>
                <li className="flex items-center">
                  <span className="mr-4 p-[10px] font-semibold text-base text-gray-900 leading-[150%]">
                    3
                  </span>
                  <p className="font-semibold text-gray-900 text-sm leading-[150%]">{t.step3}</p>
                </li>
                <li className="flex items-center">
                  <span className="mr-4 p-[10px] font-semibold text-base text-gray-900 leading-[150%]">
                    4
                  </span>
                  <p className="font-semibold text-gray-900 text-sm leading-[150%]">{t.step4}</p>
                </li>
                <li className="flex items-center">
                  <span className="mr-4 p-[10px] font-semibold text-base text-gray-900 leading-[150%]">
                    5
                  </span>
                  <p className="font-semibold text-gray-900 text-sm leading-[150%]">{t.step5}</p>
                </li>
              </ul>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
