import { Button, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { ClickmaxLogo, ComputerDevice, MobileDevice } from '@/shared/ui/icons'

interface TemplatePreviewModalProps {
  name: string
  images: string[]
}

export const TemplatePreviewModal = NiceModal.create(
  ({ name, images }: TemplatePreviewModalProps) => {
    const [selectedDevice, setSelectedDevice] = useState('computer')

    const { visible, remove } = useModal()

    const { t } = useTranslation()
    const templateSelectorTranslations = t('templateSelector', {
      returnObjects: true,
    })

    const devices = [
      {
        deviceName: 'computer',
        icon: (
          <ComputerDevice
            className={cn('stroke-[#61666D]', selectedDevice === 'computer' && 'stroke-white')}
          />
        ),
        styles: 'max-w-full',
      },
      {
        deviceName: 'mobile',
        icon: (
          <MobileDevice
            className={cn('stroke-[#61666D]', selectedDevice === 'mobile' && 'stroke-white')}
          />
        ),
        styles: 'max-w-[375px]',
      },
    ]

    // TODO: Remover mock ao integrar com backend
    type CategoriesMockupType = {
      id: number
      category: string
      name: string
      imageUrl?: string
    }

    const CATEGORIES_MOCKUP: CategoriesMockupType[] = [
      {
        id: 1,
        category: 'Categorie 1',
        name: 'Name 1',
        imageUrl: images[0],
      },
      {
        id: 2,
        category: 'Categorie 2',
        name: 'Name 2',
        imageUrl: images[0],
      },
      {
        id: 3,
        category: 'Categorie 3',
        name: 'Name 3',
        imageUrl: images[0],
      },
      {
        id: 4,
        category: 'Categorie 4',
        name: 'Name 4',
        imageUrl: images[0],
      },
    ]

    return (
      <Modal.Root open={visible} onOpenChange={remove}>
        <Modal.Portal>
          <Modal.Overlay onClick={remove} />
          <Modal.Content className="max-h-[800px] min-h-[800px] min-w-[1440px] max-w-[1440px] bg-gray-base shadow-box-shadow">
            <div className="flex w-full items-center justify-between pb-[10px]">
              <div className="flex items-center justify-center gap-6">
                <ClickmaxLogo className="fill-primary-800" />

                <Modal.Title className="font-bold text-lg capitalize">{name}</Modal.Title>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex cursor-pointer items-center justify-center rounded-full bg-gray-300">
                  {devices.map(({ deviceName, icon }) => {
                    return (
                      <div
                        key={deviceName}
                        className={cn('rounded-full px-5 py-2', {
                          'bg-primary-600': deviceName === selectedDevice,
                        })}
                        onClick={() => setSelectedDevice(deviceName)}
                        onKeyDown={() => setSelectedDevice(deviceName)}
                      >
                        {icon}
                      </div>
                    )
                  })}
                </div>

                <span className="h-8 w-[1px] bg-gray-300" />

                <Button variant="outlined" onClick={remove} className="min-w-[166px]">
                  {templateSelectorTranslations.preview.closeButton}
                </Button>
              </div>
            </div>

            {/* TODO: Ajustar tamanho do frame e imagens dos cards*/}

            <div className="flex h-full w-full justify-center gap-4">
              <div className="hide-scrollbar flex h-[680px] w-full max-w-[306px] shrink-0 flex-col items-start gap-4 overflow-auto">
                {CATEGORIES_MOCKUP.map((category) => (
                  <div
                    key={category.id}
                    className="flex max-h-[233px] w-full flex-col items-start gap-4 self-stretch rounded-2xl border border-gray-200 bg-gray-base p-4"
                  >
                    <div className="flex h-full flex-col items-start gap-4 self-stretch">
                      <div className="flex items-start self-stretch">
                        <div className="flex rounded-2xl bg-gray-100 px-2 py-[2px] shadow-box-shadow">
                          <span className="text-center font-semibold text-[9px] text-gray-700 uppercase leading-[140%] tracking-[0.36px]">
                            {category.category}
                          </span>
                        </div>
                      </div>

                      <span className="-tracking-[0.28px] font-semibold text-black-base text-sm leading-[140%]">
                        {category.name}
                      </span>
                    </div>

                    <div className="flex min-h-[138px] min-w-[226px] self-stretch rounded-2xl bg-black-base">
                      <img
                        src={category.imageUrl}
                        alt=""
                        className="flex h-full w-full self-stretch rounded-2xl bg-no-repeat object-cover"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex min-h-full w-full items-center justify-center bg-gray-base">
                <iframe
                  title="Preview"
                  src={images[0]}
                  className={cn(
                    'flex h-full w-full shrink-0 self-stretch transition-all duration-700',
                    devices.find(({ deviceName }) => deviceName === selectedDevice)?.styles,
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
