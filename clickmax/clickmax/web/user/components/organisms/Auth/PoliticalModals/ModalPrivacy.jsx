'use client'

import { Button, Icons } from '@/components/atoms'
import { MarkdownConverter, Modal } from '@/components/molecules'
import { MarkdownContent } from '@/constants'
import { useResetScroll } from '@/hooks'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'

export default function ModalPrivacy ({ open, handleClose, backAction }) {
  const t = useTranslations('PrivacyPolicy')

  const resetScroll = useResetScroll('policy-content')

  useEffect(() => {
    if (!open) {
      return
    }

    resetScroll()
  }, [open])

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[800px]">
        {backAction && (
          <button type='button' className='text-subtitle flex gap-2 font-bold mb-8' onClick={backAction}>
            <Icons.ArrowLeft className='stroke-subtitle' />
            {t('back')}
          </button>)
        }
        <Modal.Title>{t('title')}</Modal.Title>
        <Modal.Subtitle >{t('subtitle').replace('/date/', '28/06/2023')}</Modal.Subtitle>
        <Modal.Content>
          <div id="policy-content" className='my-6 max-h-[340px] overflow-auto rounded-md ring-1 ring-details-outline p-4'>
            <MarkdownConverter>
              {MarkdownContent.PrivacyPolicyContent}
            </MarkdownConverter>
          </div>
        </Modal.Content>
        <Modal.Footer>
          <Button className='btn btn-primary' onClick={handleClose}>{t('close')}</Button>
        </Modal.Footer>
      </Modal.Body>
    </Modal>
  )
}
