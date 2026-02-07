'use client'

import { Button, Icons } from '@/components/atoms'
import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useSnapshot } from 'valtio'

export default function Preview () {
  const t = useTranslations('Pages.Preview')

  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  function handleClose () {
    globalActions.modal.close()
  }

  const [selectedDevice, setSelectedDevice] = useState('desktop')

  const styles = {
    desktop: 'max-w-full',
    mobile: 'max-w-[375px]'
  }

  const devices = [
    { device: 'desktop', icon: <Icons.Desktop /> },
    { device: 'mobile', icon: <Icons.Mobile /> },
  ]

  return (
    <Modal open={id === Modals.PAGE_PREVIEW} onOpenChange={handleClose}>
      <Modal.Body className="sm:w-[80%] sm:max-w-[1155px] !p-0 relative h-[70vh] lg:h-[80vh] xl:h-[85vh] 2xl:h-[90vh]">
        <div className="h-full p-6">
          <div>
            <div className="w-full justify-center flex gap-6 py-4">
              {devices.map(({ device, icon }) => {
                return (
                  <Button
                    key={device}
                    className={cn(
                      'btn-outlined p-2 hover:border-primary-max hover:bg-[#E4ECFF]',
                      {
                        'border-primary-max bg-[#E4ECFF]':
                          device === selectedDevice,
                      }
                    )}
                    onClick={() => setSelectedDevice(device)}
                  >
                    {icon}
                  </Button>
                )
              })}
            </div>
          </div>

          <div className="w-full h-full max-h-[calc(100%-170px)] flex justify-center">
            <iframe src={`https://${info?.page}`} frameBorder="0" className={cn('w-full h-full transition-all duration-700 rounded border border-solid border-details-line', styles[selectedDevice])}></iframe>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 w-full px-6 py-4 bg-white border-t border-t-details-line">
          <div className="flex gap-6 justify-end w-full">
            <Button className="btn-outlined" onClick={handleClose}>
              {t('cancel')}
            </Button>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  )
}
