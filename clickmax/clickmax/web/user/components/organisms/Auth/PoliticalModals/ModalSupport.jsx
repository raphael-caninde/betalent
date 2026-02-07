'use client'
import { Button, Icons, Tooltip } from '@/components/atoms'
import { Modal } from '@/components/molecules'
import { contactInfos } from '@/constants/contactInfos'
import { useCopyToClipboard } from '@/hooks'
import { globalStore } from '@/store'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

export default function ModalSupport ({ open, handleClose }) {
  const t = useTranslations('Support')
  const actionStyle =
    'font-bold flex px-4 py-6 rounded-sm ring-1 ring-details-outline w-full flex gap-4'
  const iconStyle = 'stroke-primary-max cursor-pointer'

  const {
    checkout: { plans },
  } = useSnapshot(globalStore)

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Body className='sm:max-w-[440px]'>
        <Modal.Title>{t('title')}</Modal.Title>
        <Modal.Subtitle>{t('subtitle')}</Modal.Subtitle>
        <Modal.Content className='flex flex-col gap-6 my-6'>
          <Tooltip
            className='w-full'
            message="E-mail copiado"
            side="top"
            open={openTooltip[0] || false}
          >

            <button onClick={() => handleTooltipCopy(contactInfos.mailSupport, 0)} className={actionStyle}>
              <Icons.Copy width={24} height={24} className={iconStyle} />
              {t('email')}
            </button>
          </Tooltip>
          {plans.data?.name !== 'semestre' && (
            <a
              target='_blank'
              className={actionStyle}
              href={contactInfos.wppLink}
              rel='noreferrer'
              onClick={() =>
                triggerGTagEvent('click', {
                  event_label: 'CTA Abrir Whatsapp',
                  event_category: 'auth',
                })
              }
            >
              <Icons.ArrowRedirect
                width={24}
                height={24}
                className={iconStyle}
              />
              {t('wpp')}
            </a>
          )}
        </Modal.Content>
        <Modal.Footer>
          <Button className='btn btn-primary' onClick={handleClose}>
            {t('close')}
          </Button>
        </Modal.Footer>
      </Modal.Body>
    </Modal>
  )
}
