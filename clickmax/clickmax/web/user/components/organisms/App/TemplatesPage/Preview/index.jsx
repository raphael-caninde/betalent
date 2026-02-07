'use client'

import { useTranslations } from 'next-intl'
import { Button, Icons as IconsDs } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import { useState, useEffect } from 'react'

import { globalActions, globalStore } from '@/store'
import { Modal } from '@/components/molecules'
import { cn } from '@/utils/classnames'
import { Modals } from '@/constants'
import { Icons } from '@/components/atoms'
import Image from 'next/image'

export default function Preview () {
  const { page: { showTemplatePack } } = useSnapshot(globalStore)
  const { modal: { id, info: page } } = useSnapshot(globalStore)

  const templatePack = showTemplatePack.data

  const [selectedTemplate, setSelectedTemplate] = useState()
  const [selectedDevice, setSelectedDevice] = useState('desktop')

  const t = useTranslations('TemplatePages')

  function handleClose () {
    globalActions.modal.close()
  }

  const styles = {
    desktop: 'max-w-full',
    mobile: 'max-w-[375px]'
  }

  const devices = [
    { device: 'desktop', icon: <Icons.Setup /> },
    { device: 'mobile', icon: <Icons.Phone /> },
  ]

  useEffect(() => {
    setSelectedTemplate(page)

    if (page?.packName) {
      globalActions.page.showTemplatePack({
        packName: page?.packName,
        perPage: 1000,
      })
    }
  }, [page])

  return (
    <Modal open={id === Modals.PAGE_PREVIEW} onOpenChange={handleClose}>
      <Modal.Body className='w-full sm:max-w-full !p-0 relative h-[100vh] rounded-none sm:m-0'>
        <div className='w-full flex justify-between items-center py-[10px] px-6'>
          <div className='flex gap-6 items-center'>
            <div className='flex items-center mb-2'>
              <IconsDs.LetterC className='fill-primary-800' />
              <IconsDs.LetterX className='fill-primary-800' />
            </div>
            <Modal.Title className='font-bold capitalize text-lg'>{page?.name}</Modal.Title>
          </div>

          <div className='flex items-center gap-6'>
            <div className='flex items-center bg-gray-300 justify-center rounded-full cursor-pointer'>
              {devices.map(({ device, icon }) => {
                return (
                  <div
                    key={device}
                    className={cn(
                      'py-2 px-5 rounded-full',
                      {
                        'bg-primary-600':
                          device === selectedDevice,
                      }
                    )}
                    onClick={() => setSelectedDevice(device)}
                  >
                    {icon}
                  </div>
                )
              })}
            </div>
            <span className='w-[1px] h-8 bg-gray-300' />
            <Button variant='outlined' onClick={handleClose} className='min-w-[166px]'>
              {t('close')}
            </Button>
          </div>
        </div>

        <div className='w-full h-full flex justify-center'>
          {
            templatePack && templatePack.length > 0 && (
              <div className='w-full max-w-[306px] flex flex-col gap-4 px-6 py-8 pb-24 overflow-auto'>
                {
                  templatePack.map(template => (
                    <div
                      key={template?.id}
                      className={cn('w-full max-w-[233px] min-h-[236px] max-h-[236px] rounded-2xl flex flex-col gap-4 p-4 cursor-pointer',
                        template?.id === selectedTemplate?.id ? 'bg-[#F8F9FA] border border-gray-200' : ''
                      )}
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <div className='flex items-center w-fit justify-center py-[2px] px-2 bg-gray-100 rounded-full text-center'>
                        <span className='text-[9px] font-semibold text-gray-700 uppercase text-center leading-[140%] tracking-[0.36px]'>
                          {template.type}
                        </span>
                      </div>

                      <div className='flex h-fit w-full items-center justify-start'>
                        <span className='text-sm font-semibold text-black-base max-w-max truncate leading-[140%] -tracking-[0.28px]'>
                          {template.name}
                        </span>
                      </div>

                      <Image
                        src={template.imageUrl}
                        alt={t('Body.Cards.imageAlt')}
                        quality={100}
                        width={216}
                        height={227}
                        priority
                        className='flex items-start justify-start self-stretch rounded-2xl min-h-[138px] max-h-[138px] object-cover object-top'
                      />
                    </div>
                  ))
                }
              </div>
            )
          }

          <div className='w-full h-full flex items-center justify-center bg-[#F8F9FA]'>
            <iframe
              src={`https://${selectedTemplate?.url}?preview=true`}
              frameBorder='0'
              className={cn('w-full h-full transition-all duration-700 rounded', styles[selectedDevice])}
            />
          </div>
        </div>
      </Modal.Body>
    </Modal>
  )
}
