'use client'

import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useFormatter, useTranslations } from 'next-intl'
import { Button, Tooltip, Typography } from '@/components/atoms'
import { globalStore } from '@/store'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { useCopyToClipboard } from '@/hooks'

export default function DetailsModal () {
  const t = useTranslations('Integrations.Details')
  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })
  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    triggerGTagEvent('click', {
      event_label: 'CTA fechar',
      event_category: 'webhooks',
    })
    modalActions.close()
  }

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const headers = JSON.stringify(info?.headers, null, 2)
  const body = JSON.stringify(info?.body, null, 2)

  return (
    <Modal open={id === Modals.SHOW_WEBHOOK} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[805px]">
        <Modal.Title>{info?.id}</Modal.Title>
        <Modal.Subtitle className='mt-0'>{t('id')}</Modal.Subtitle>
        <div className='w-full mt-6 flex flex-wrap gap-4'>
          <div className='w-full flex justify-end'>
            <div className='flex gap-[25px]'>
              <div>
                <Typography.Body size='sm' className='font-bold mb-2'>{t('date')}</Typography.Body>
                <Typography.Subtitle size='sm'>{formatter.dateTime(new Date(info?.date), {
                  year: 'numeric',
                  month: 'numeric',
                  day: 'numeric',
                })}</Typography.Subtitle>
              </div>
              <div>
                <Typography.Body size='sm' className='font-bold mb-2'>{t('time')}</Typography.Body>
                <Typography.Subtitle size='sm'>{formatter.dateTime(new Date(info?.date), {
                  hour: 'numeric',
                  minute: 'numeric',
                })}</Typography.Subtitle>
              </div>
            </div>
          </div>
          <div className='w-full'>
            <Typography.Body>{t('headers')}</Typography.Body>
            <div className='w-full min-h-[128px] bg-neutral-100 rounded border border-zinc-200 flex-col justify-start items-start inline-flex mt-2'>
              <div className='w-full flex justify-between px-4 py-2 bg-slate-200 rounded-tl rounded-tr'>
                <Typography.Body>{t('json')}</Typography.Body>
                <Tooltip
                message="Código copiado"
                side="bottom"
                open={openTooltip[0] || false}
              >
                <Button
                  className="btn btn-outlined-primary !border-0 flex gap-2"
                  onClick={() =>
                    handleTooltipCopy(headers, 0)
                  }
                >
                  <Typography.Body size='xs'>{t('copy')}</Typography.Body>
                </Button>
              </Tooltip>
              </div>
              <code className='px-4 py-2 justify-start items-start inline-flex whitespace-pre-wrap break-all'>
                {headers}
              </code>
            </div>
          </div>
          <div className='w-full'>
            <Typography.Body>{info?.type === 'in' ? t('response') : t('request')}</Typography.Body>
            <div className='w-full min-h-[128px] bg-neutral-100 rounded border border-zinc-200 flex-col justify-start items-start inline-flex mt-2'>
              <div className='w-full flex justify-between px-4 py-2 bg-slate-200 rounded-tl rounded-tr'>
                <Typography.Body>{t('json')}</Typography.Body>
                <Tooltip
                message="Código copiado"
                side="bottom"
                open={openTooltip[1] || false}
              >
                <Button
                  className="btn btn-outlined-primary !border-0 flex gap-2"
                  onClick={() =>
                    handleTooltipCopy(body, 1)
                  }
                >
                  <Typography.Body size='xs'>{t('copy')}</Typography.Body>
                </Button>
              </Tooltip>
              </div>
              <code className='px-4 py-2 justify-start items-start inline-flex whitespace-pre-wrap break-all'>
                {body}
              </code>
            </div>
          </div>
        </div>
        <Modal.Footer>
          <Button className="btn btn-primary" onClick={handleClose}>
            {t('close')}
          </Button>
        </Modal.Footer>
      </Modal.Body>
    </Modal>
  )
}
