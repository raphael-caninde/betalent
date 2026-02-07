'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { useTranslations } from 'next-intl'
import { Button, Input, Label, Modal } from '@clickmax/ui'
import { useEffect, useState } from 'react'

export default function FileModal ({ selectVideo, editVideo, videoToEdit }) {
  const t = useTranslations('CreateTemplateFunnel.Body.VideoModal')

  const { modal: { id, info } } = useSnapshot(globalStore)

  const initialVideoEmptyState = { title: '', url: '' }

  const [video, setVideo] = useState(initialVideoEmptyState)

  const handleClose = () => {
    modalActions.close()
    setVideo(initialVideoEmptyState)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setVideo(prevState => ({ ...prevState, [name]: value }))
  }

  const handleSaveVideo = () => {
    switch (info.functionType) {
      case 'upload':
        selectVideo(video)
        setVideo(initialVideoEmptyState)
        break
      case 'edit':
        editVideo(video)
        setVideo(initialVideoEmptyState)
        break
    }

    handleClose()
  }

  useEffect(() => {
    if (videoToEdit) {
      setVideo(videoToEdit)
    }
  }, [videoToEdit])

  return (
    <Modal.Root open={id === Modals.FUNNEL_VIDEO} onOpenChange={handleClose}>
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
                  name='title'
                  value={video?.title}
                  placeholder={t('titlePlaceholder')}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className='w-full max-w-[598px] flex flex-col gap-4 pb-8'>
              <div className='flex flex-col gap-4'>
                <Label className='text-black-base text-sm font-medium leading-[120%] -tracking-[0.07px]'>
                  {t('urlInput')}
                </Label>

                <Input.Field
                  name='url'
                  value={video?.url}
                  placeholder={t('urlPlaceholder')}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <Button
              type='button'
              disabled={!video?.title.trim() || !video?.url.trim()}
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
