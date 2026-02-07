import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import Tooltip from '@/components/atoms/tooltip'
import Typography from '@/components/atoms/typography'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import { useSheet } from '@/hook/use-sheet'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export type IntegrationDetailsModalProps = {
  info: {
    id: string
    headers?: {
      [key: string]: string
    }
    body?: {
      [key: string]: string
    }
    date: string
    type: string
  }
}

export const IntegrationDetailsModal = NiceModal.create(
  ({ info }: IntegrationDetailsModalProps) => {
    const { t: translations } = useTranslation()
    const t = translations('Integrations.Details', { returnObjects: true })

    const { close, visible } = useSheet()

    const handleClose = () => {
      triggerGTagEvent('click', {
        event_label: 'CTA fechar',
        event_category: 'webhooks',
      })
      close()
    }

    const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

    const headers = JSON.stringify(info?.headers, null, 2)
    const body = JSON.stringify(info?.body, null, 2)

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay onClick={handleClose} />
          <Modal.Content className="w-full max-w-[400px] sm:max-w-[805px]">
            <Modal.Title className="w-full text-start font-bold">{info?.id}</Modal.Title>
            <p className="w-full text-start text-sm text-subtitle md:text-base">{t.id}</p>

            <div className="mt-6 flex max-h-[580px] w-full flex-wrap gap-4 overflow-auto">
              <div className="flex w-full justify-end">
                <div className="flex gap-[25px]">
                  <div>
                    <Typography.Body size="sm" className="mb-2 font-bold">
                      {t.date}
                    </Typography.Body>
                    <Typography.Subtitle size="sm">
                      {new Date(info?.date).toLocaleDateString()}
                    </Typography.Subtitle>
                  </div>
                  <div>
                    <Typography.Body size="sm" className="mb-2 font-bold">
                      {t.time}
                    </Typography.Body>
                    <Typography.Subtitle size="sm">
                      {new Date(info?.date).toLocaleTimeString()}
                    </Typography.Subtitle>
                  </div>
                </div>
              </div>
              <div className="w-full">
                <Typography.Body>{t.headers}</Typography.Body>
                <div className="mt-2 inline-flex min-h-[128px] w-full flex-col items-start justify-start rounded border border-zinc-200 bg-neutral-100">
                  <div className="flex w-full justify-between rounded-tl rounded-tr bg-slate-200 px-4 py-2">
                    <Typography.Body>{t.json}</Typography.Body>
                    <Tooltip message="Código copiado" side="bottom" open={openTooltip[0] || false}>
                      <Button
                        className="btn btn-outlined-primary !border-0 flex gap-2"
                        onClick={() => handleTooltipCopy(headers, 0)}
                      >
                        <Typography.Body size="xs">{t.copy}</Typography.Body>
                      </Button>
                    </Tooltip>
                  </div>
                  <code className="inline-flex items-start justify-start whitespace-pre-wrap break-all px-4 py-2">
                    {headers}
                  </code>
                </div>
              </div>
              <div className="w-full">
                <Typography.Body>{info?.type === 'in' ? t.response : t.request}</Typography.Body>
                <div className="mt-2 inline-flex min-h-[128px] w-full flex-col items-start justify-start rounded border border-zinc-200 bg-neutral-100">
                  <div className="flex w-full justify-between rounded-tl rounded-tr bg-slate-200 px-4 py-2">
                    <Typography.Body>{t.json}</Typography.Body>
                    <Tooltip message="Código copiado" side="bottom" open={openTooltip[1] || false}>
                      <Button
                        className="btn btn-outlined-primary !border-0 flex gap-2"
                        onClick={() => handleTooltipCopy(body, 1)}
                      >
                        <Typography.Body size="xs">{t.copy}</Typography.Body>
                      </Button>
                    </Tooltip>
                  </div>
                  <code className="inline-flex items-start justify-start whitespace-pre-wrap break-all px-4 py-2">
                    {body}
                  </code>
                </div>
              </div>
            </div>
            <div className="mt-6 flex w-full justify-end">
              <Button className="btn btn-primary" onClick={handleClose}>
                {t.close}
              </Button>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
