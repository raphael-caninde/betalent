import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { cn } from '@/shared/lib/classnames'

export type PreviewPageModalProps = {
  pageUrl: string
}

export const PreviewPageModal = NiceModal.create(({ pageUrl }: PreviewPageModalProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Pages.Preview', { returnObjects: true })

  const { visible, close } = useSheet()

  function handleClose() {
    close()
  }

  const [selectedDevice, setSelectedDevice] = useState<'desktop' | 'mobile'>('desktop')

  const styles = {
    desktop: 'max-w-full',
    mobile: 'max-w-[375px]',
  }

  const devices = [
    { device: 'desktop', icon: <Icons.Desktop /> },
    { device: 'mobile', icon: <Icons.Mobile /> },
  ] as { device: 'desktop' | 'mobile'; icon: JSX.Element }[]

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="!p-0 h-[70vh] sm:w-[80%] sm:max-w-[1155px] lg:h-[80vh] xl:h-[85vh] 2xl:h-[90vh]">
          <div className="h-full w-full p-6">
            <div>
              <div className="flex w-full justify-center gap-6 py-4">
                {devices.map(({ device, icon }) => {
                  return (
                    <Button
                      key={device}
                      className={cn('!p-2', {
                        'gradient-header-button-selected text-white': device === selectedDevice,
                      })}
                      onClick={() => setSelectedDevice(device)}
                    >
                      {icon}
                    </Button>
                  )
                })}
              </div>
            </div>

            <div className="flex h-full max-h-[calc(100%-170px)] w-full justify-center">
              <iframe
                title="preview"
                src={`https://${pageUrl}`}
                frameBorder="0"
                className={cn(
                  'w-full rounded border border-details-line border-solid transition-all duration-700',
                  styles[selectedDevice],
                )}
              />
            </div>
          </div>

          <div className="fixed bottom-0 left-0 w-full rounded-b-2xl border-t border-t-details-line bg-white px-6 py-4">
            <div className="flex w-full justify-end gap-6">
              <Button className="btn-outlined" onClick={handleClose}>
                {t.cancel}
              </Button>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
