'use client'

import { Modal, Spinner } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

import { Icons, Switch, Tooltip } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useCopyToClipboard } from '@/hooks'
import { cn } from '@/utils/classnames'
import { Modals } from '@/constants'

export default function ShareModal () {
  const t = useTranslations('Automations.Share')
  const {
    modal: { id },
    shareWorkflow: { flow, generate: { isLoading } }
  } = useSnapshot(globalStore)

  const [type, setType] = useState('link')
  const [shareSingle, setShareSingle] = useState(false)

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  async function enableShare (item) {
    await globalActions.shareWorkflow.enableShare({ id: flow?.data?.id, shareSingle: item })
    await globalActions.shareWorkflow.getFlow(flow?.data?.id)
  }

  useEffect(() => {
    if (flow.data?.id) {
      if (!flow.data?.shareId) {
        enableShare()
      }

      if (flow.data?.shareSingle) {
        setShareSingle(flow.data?.shareSingle)
      }
    }
  }, [flow])

  const handleClose = () => {
    globalActions.shareWorkflow.setFlow(null)
    globalActions.modal.close()
  }

  const link = typeof window === 'undefined' ? '' : `${window.location.protocol}//${window.location.host}/import-automation/${flow?.data?.shareId}`

  return (
    <Modal.Root open={id === Modals.SHARE_AUTOMATIONS} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='py-8 px-6 flex-row justify-between items-start gap-6 max-w-[845px] min-w-[845px]'>
          {isLoading && (
            <div className='absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-100 rounded-2xl'>
              <Spinner />
            </div>
          )}
          <Modal.Cancel className='absolute -top-10 right-0'>
            <div className='w-6 h-6 flex justify-center items-center rounded-full leading-none bg-[#f9fafb]'>
              <Icons.Close width={15} height={15} className='stroke-heading w-3 h-3' />
            </div>
          </Modal.Cancel>

          <Modal.Title className='w-auto text-start text-heading text-[22px] font-semibold font-manrope leading-tight'>
            {t('title')}
          </Modal.Title>

          <div className='w-full max-w-[489px] flex flex-col gap-8'>
            <div className='hidden justify-between gap-3 rounded-[32px] p-2 bg-details-hover2'>
              <button
                type='button'
                className={cn(
                  'w-full px-6 py-3 rounded-[32px] bg-details-hover2',
                  {
                    'bg-white shadow': type === 'link'
                  }
                )}
                onClick={() => setType('link')}
              >
                <span
                  className={cn(
                    'text-center text-[#6b7280] text-sm font-semibold font-manrope leading-none',
                    {
                      'text-heading': type === 'link'
                    }
                  )}
                >
                  {t('Type.link')}
                </span>
              </button>
              <button
                type='button'
                className={cn(
                  'w-full px-6 py-3 rounded-[32px] bg-details-hover2',
                  {
                    'bg-white shadow': type === 'email'
                  }
                )}
                onClick={() => setType('email')}
              >
                <span
                  className={cn(
                    'text-center text-[#6b7280] text-sm font-semibold font-manrope leading-none',
                    {
                      'text-heading': type === 'email'
                    }
                  )}
                >
                  {t('Type.email')}
                </span>
              </button>
            </div>
            {
              type === 'link'
                ? (
                    <div className='flex flex-col'>
                      <div className='flex items-center justify-between gap-6 p-6 bg-[#eff2f7] rounded-[100px] w-full'>
                        <p data-cy='link-url' className='grow shrink basis-0 text-primary-max text-sm font-medium font-manrope leading-tight truncate'>
                          {link}
                        </p>

                        <Tooltip message={t(openTooltip[0] ? 'linkInfo' : 'linkCopy')} open={openTooltip[0] || undefined}>
                          <Icons.Copy
                            className='stroke-primary-max h-6 w-6 cursor-pointer'
                            onClick={() => handleTooltipCopy(link)}
                          />
                        </Tooltip>
                      </div>
                      <div className='my-8 w-full h-px bg-details-line' />
                      <div className='flex justify-between items-center gap-3'>
                        <div className='flex flex-col'>
                          <span className='text-[#2d2d2d] text-sm font-medium font-manrope leading-tight'>
                            {t('labelInactivateLink')}
                          </span>
                        </div>
                        <Switch
                          enabled={shareSingle}
                          onChange={async (e) => {
                            setShareSingle(e)
                            await globalActions.shareWorkflow.updateShareSingle({ id: flow?.data?.id, shareSingle: e })
                          }}
                        />
                      </div>
                    </div>
                  )
                : (
                    <div className='flex flex-col' />
                  )
            }
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
