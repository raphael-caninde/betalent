import type { GetAllocatedWhatsAppInstances2xxItem } from '@clickmax/hermes-sdk'
import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import type { AxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { getWhatsappAllocationsQueryOptions } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import { useGetWhatsAppQrCodeMutation } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-qrcode-mutation'
import { clearableDelay, Delay } from '@/shared/lib/delay'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { getErrorMessage } from '@/shared/lib/i18n/get-error-message'
import { queryClient } from '@/shared/lib/query-client'
import { CloseButton } from '@/shared/ui/close-button'
import { RefreshIcon, X } from '@/shared/ui/icons'
import { Spinner } from '@/shared/ui/spinner'
import { appToast } from '@/shared/ui/toast'

interface ArticleProps {
  title: string
  children: React.ReactNode
}

const MAX_TRIES = 3

function Article({ title, children }: ArticleProps) {
  if (!Array.isArray(children)) return null
  return (
    <article className="py-9">
      <h2 className="pb-3 font-semibold text-2xl text-black-base tracking-tighter">{title}</h2>
      <ol className="flex flex-col gap-3">
        {children.map((item, index) => (
          <li key={index} className="flex items-center gap-4">
            <span className="flex h-8 min-h-8 w-8 min-w-8 items-center justify-center font-semibold text-base text-gray-900">
              {index + 1}
            </span>
            <span className="font-medium text-gray-900 text-sm">{item}</span>
          </li>
        ))}
      </ol>
    </article>
  )
}

const phoneConnectedQrCodeError = [
  'No idle instance available, try waiting a few seconds',
  'Phone is already connected',
]

export interface AddWhatsappNewNumberModalProps {
  initialAllocations?: GetAllocatedWhatsAppInstances2xxItem[]
  lostChat?: string
  onConnected?(added: GetAllocatedWhatsAppInstances2xxItem): void
}

export const AddWhatsappNewNumberModal = NiceModal.create<AddWhatsappNewNumberModalProps>(
  ({ initialAllocations, lostChat, onConnected }) => {
    const { visible, close } = useSheet()

    const [retries, setRetries] = useState(0)

    const {
      mutateAsync: getWhatsappQRCode,
      data: qrCode,
      isPending,
    } = useGetWhatsAppQrCodeMutation()

    const { t } = useLocalTranslation(
      'workflowFeatures.setupTrigger.channel.whatsapp.newNumberModal',
    )

    function closeSuccesfully(added: GetAllocatedWhatsAppInstances2xxItem) {
      close()
      appToast.success({
        title: t('titleNewNumber'),
        description: t('descriptionNewNumber'),
      })

      onConnected?.(added)
    }

    async function checkNewNumberAdded() {
      const options = getWhatsappAllocationsQueryOptions()
      await queryClient.invalidateQueries({ queryKey: options.queryKey })
      const allocations = await queryClient.fetchQuery(options)

      if (allocations.length > (initialAllocations?.length ?? 0)) {
        const newNumber = allocations.find((a) => !initialAllocations?.find((ia) => ia.id === a.id))

        if (newNumber) closeSuccesfully(newNumber)
      }
    }

    async function getQrCode() {
      try {
        await getWhatsappQRCode({ type: 'base64' })
        await checkNewNumberAdded()
      } catch (e) {
        const axiosErr = e as AxiosError<{ message: string }>
        const data = axiosErr.response?.data

        if (!data) return

        if (phoneConnectedQrCodeError.includes(data.message)) {
          await checkNewNumberAdded()
        } else {
          const { title, description } = getErrorMessage(data.message)
          appToast.error({ title, description })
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
          <Modal.Content className="!w-full !max-w-[902px] items-start bg-[#F8F9FA] [&>div]:px-0 [&>div]:pb-0">
            <CloseButton icon={X} className="-top-10 right-0" onClick={close} />

            <Modal.Title className="pb-4">{t('title')}</Modal.Title>
            <Modal.Description className="pb-4 text-gray-900 text-xs">
              {t('userAlert')}
            </Modal.Description>
            {lostChat ? (
              <Modal.Description className="pb-4 text-gray-900 text-xs">
                {t('lostChatAlert', { number: lostChat })}
              </Modal.Description>
            ) : null}
            <div className="flex w-full rounded-2xl bg-white px-6">
              <figure className="py-9 pr-7 pl-4">
                {isPending ? (
                  <div className="flex h-[249px] w-[255px] items-center justify-center">
                    <Spinner />
                  </div>
                ) : retries < MAX_TRIES && !!qrCode ? (
                  <div className="h-[250px] w-[250px] bg-gray-300">
                    <img src={qrCode} alt={t('qrcodeAlt')} />
                  </div>
                ) : (
                  <div className="flex h-[250px] w-[250px] items-center justify-center">
                    <Button className="flex items-center gap-2" type="button" onClick={resetQrCode}>
                      <RefreshIcon width={20} height={20} stroke="white" strokeWidth={2} />
                      {t('newQrcodeButton')}
                    </Button>
                  </div>
                )}
              </figure>

              <Article title={t('instructions.title')}>
                <span>{t('instructions.description1')}</span>
                <span>{t('instructions.description2')}</span>
                <span>{t('instructions.description3')}</span>
                <span>{t('instructions.description4')}</span>
                <span>{t('instructions.description5')}</span>
              </Article>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
