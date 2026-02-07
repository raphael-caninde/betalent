'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { useTranslations } from 'next-intl'
import { Button, Input, Label, Modal } from '@clickmax/ui'
import { useState } from 'react'

export default function FileModal ({ uploadVideo, replaceVideo }) {
  const t = useTranslations('CreateTemplateFunnel.Body.VideoModal')

  const [videoTitle, setVideoTitle] = useState('')

  const { modal: { id, info } } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const handleSaveVideo = () => {
    switch (info.functionType) {
      case 'upload':
        uploadVideo(videoTitle)
        break
      case 'replace':
        replaceVideo(videoTitle)
        break
    }

    handleClose()
  }

  return (
    <Modal.Root open={id === Modals.FUNNEL_VIDEO_TITLE} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />

        <Modal.Content>
          <div className='flex w-full py-5 items-center self-stretch border-b border-gray-300'>
            <Modal.Title className='text-black-base w-full text-start text-base font-semibold leading-[130%] -tracking-[0.08px]'>
              {t('modalTitle')}
            </Modal.Title>
          </div>

          <div className='flex flex-col w-full py-5 items-start self-stretch'>
            <div className='w-full max-w-[598px] flex flex-col gap-4 pb-8'>
              <div className='flex flex-col gap-4'>
                <Label className='text-black-base text-sm font-medium leading-[120%] -tracking-[0.07px]'>
                  {t('titleInput')}
                </Label>

                <Input.Field
                  placeholder={t('titlePlaceholder')}
                  onChange={e => setVideoTitle(e.target.value)}
                />
              </div>
            </div>

            <Button
              type='button'
              disabled={!videoTitle.trim()}
              onClick={handleSaveVideo}
              className='min-w-full flex justify-center'
            >
              {t('modalButton')}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
