import { Button, Icons as IconsDS, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import type { TemplatePageType } from '@/services/pages/pages-contract'
import { useShowTemplatePackQuery } from '@/services/pages/use-pages-query'
import { cn } from '@/shared/lib/classnames'

export const PreviewModal = NiceModal.create(
  ({ page }: { page: { packName: string; name: string } }) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('TemplatePages', { returnObjects: true })

    const [selectedDevice, setSelectedDevice] = useState('desktop')
    const [selectedTemplate, setSelectedTemplate] = useState<TemplatePageType>()
    const styles = {
      desktop: 'max-w-full',
      mobile: 'max-w-[375px]',
    }

    const devices = [
      { device: 'desktop', icon: <Icons.Setup /> },
      { device: 'mobile', icon: <Icons.Phone /> },
    ]

    const { data: showTemplatePack } = useShowTemplatePackQuery({
      packName: page?.packName,
      perPage: 1000,
    })

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="!p-0 relative h-[100vh] w-full rounded-none sm:m-0 sm:max-w-full">
            <div className="flex w-full items-center justify-between px-6 py-[10px]">
              <div className="flex items-center gap-6">
                <div className="mb-2 flex items-center">
                  <IconsDS.LetterC className="fill-primary-800" />
                  <IconsDS.LetterX className="fill-primary-800" />
                </div>
                <Modal.Title className="font-bold text-lg capitalize">{page?.name}</Modal.Title>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex cursor-pointer items-center justify-center rounded-full bg-gray-300">
                  {devices.map(({ device, icon }) => {
                    return (
                      <button
                        type="button"
                        key={device}
                        className={cn('rounded-full px-5 py-2', {
                          'bg-primary-600': device === selectedDevice,
                        })}
                        onClick={() => setSelectedDevice(device)}
                      >
                        {icon}
                      </button>
                    )
                  })}
                </div>
                <span className="h-8 w-[1px] bg-gray-300" />
                <Button variant="outlined" onClick={close} className="min-w-[166px]">
                  {t.close}
                </Button>
              </div>
            </div>

            <div className="flex h-full w-full justify-center">
              {showTemplatePack && showTemplatePack.data.length > 0 && (
                <div className="flex w-full max-w-[306px] flex-col gap-4 overflow-auto px-6 py-8 pb-24">
                  {showTemplatePack.data.map((template) => (
                    <button
                      type="button"
                      key={template?.id}
                      className={cn(
                        'flex max-h-[236px] min-h-[236px] w-full max-w-[233px] cursor-pointer flex-col gap-4 rounded-2xl p-4',
                        template?.id === selectedTemplate?.id
                          ? 'border border-gray-200 bg-[#F8F9FA]'
                          : '',
                      )}
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <div className="flex w-fit items-center justify-center rounded-full bg-gray-100 px-2 py-[2px] text-center">
                        <span className="text-center font-semibold text-[9px] text-gray-700 uppercase leading-[140%] tracking-[0.36px]">
                          {template.type}
                        </span>
                      </div>

                      <div className="flex h-fit w-full items-center justify-start">
                        <span className="-tracking-[0.28px] max-w-max truncate font-semibold text-black-base text-sm leading-[140%]">
                          {template.name}
                        </span>
                      </div>

                      <img
                        src={template.imageUrl}
                        alt={t.Body.Cards.imageAlt}
                        width={216}
                        height={227}
                        className="flex max-h-[138px] min-h-[138px] items-start justify-start self-stretch rounded-2xl object-cover object-top"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="flex h-full w-full items-center justify-center bg-[#F8F9FA]">
                <iframe
                  title="preview"
                  src={`https://${selectedTemplate?.url}?preview=true`}
                  frameBorder="0"
                  className={cn(
                    'h-full w-full rounded transition-all duration-700',
                    styles[selectedDevice as keyof typeof styles],
                  )}
                />
              </div>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
