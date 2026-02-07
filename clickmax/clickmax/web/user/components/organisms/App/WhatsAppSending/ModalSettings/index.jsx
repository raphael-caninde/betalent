'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Button, Modal } from '@clickmax/ui'
import { useEffect, useRef, useState } from 'react'
import { Icons, Spinner } from '@/components/atoms'

const phoneConnectedQrCodeError = [
  'No idle instance available, try waiting a few seconds',
  'Phone is already connected',
]

export default function ModalSettings () {
  const t = useTranslations('ConfigWhatsApp.Body.Modal')
  const t2 = useTranslations('ConfigWhatsApp.Body.Toast')

  const retriesTimeoutRef = useRef(null)

  const {
    modal,
    whatsAppMessage: { showQrCodeInstance }
  } = useSnapshot(globalStore)

  const modalIsOpen = modal.id === Modals.CONFIG_WHATSAPP
  const lostChat = modal.info?.lostChat

  const [retries, setRetries] = useState(0)

  function closeSuccesfully (added) {
    handleClose()
    globalActions.toast.open({
      type: 'success',
      title: t2('titleNewNumber'),
      description: t2('descriptionNewNumber'),
    })
    modal.info?.onConnected?.(added)
  }

  async function checkNewNumberAdded () {
    const initialAllocations = modal.info?.allocations ?? []
    const allocations = await globalActions.whatsAppMessage.showPhoneInstances()

    if (allocations.length > initialAllocations.length) {
      const newNumber = allocations.find(a => !initialAllocations.find(ia => ia.id === a.id))

      if (newNumber) closeSuccesfully(newNumber)
    }
  }

  async function getQrCode () {
    const { message } = await globalActions.whatsAppMessage.showQrCodeInstance({ type: 'base64' })

    if (!message) return await checkNewNumberAdded()

    if (message) {
      if (phoneConnectedQrCodeError.includes(message)) {
        await checkNewNumberAdded()
      } else {
        globalActions.toast.open({ type: 'error', description: t2('addNumberFailed') })
      }
    }
  }

  useEffect(() => {
    getQrCode()

    if (!modalIsOpen || retries > 2) return

    retriesTimeoutRef.current = setTimeout(() => setRetries(r => r + 1), 20_000)

    return () => clearTimeout(retriesTimeoutRef.current)
  }, [modalIsOpen, retries])

  const handleClose = () => {
    globalActions.modal.close()
    setRetries(0)
  }

  return (
    <Modal.Root open={modalIsOpen} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={() => globalActions.modal.close()} />
        <Modal.Content className='flex gap-2 px-10 pt-10 pb-[64px] w-full max-w-[1266px]'>
          <div className='flex flex-col gap-4 w-full items-start'>
            <Modal.Title className='text-2xl text-black-base font-semibold leading-[120%] -tracking-[0.48px]'>{t('title')}</Modal.Title>
            <Modal.Description className='text-xs text-gray-900'>
              {t('userAlert')}
            </Modal.Description>
            {lostChat
              ? <Modal.Description className='text-xs text-gray-900'>
                  {t('lostChatAlert', { number: lostChat })}
                </Modal.Description>
              : null}
          </div>
          <div className='flex w-full rounded-2xl bg-white py-[60px] px-20 gap-x-[116px]'>
            <div className='flex max-w-[295px] h-[288px] w-[295px] max-h-[288px] items-center justify-center'>
              {showQrCodeInstance.isLoading
                ? <Spinner className="w-20 h-20 fill-primary-900" />
                : (retries < 3 && showQrCodeInstance.data
                    ? <img src={showQrCodeInstance.data} width={295} height={288} alt='qrcode' className={'flex max-h-[288px] max-w-[295px]'} />
                    : (
                    <div className='flex h-[249px] w-[255px] items-center justify-center'>
                      <Button
                        className='flex items-center gap-2'
                        type='button'
                        onClick={() => setRetries(0)}
                      >
                        <Icons.Reload
                          width={20}
                          height={20}
                          stroke='white'
                          strokeWidth={2}
                        />
                        {t('generateQrCode')}
                      </Button>
                    </div>
                      ))
              }
            </div>
            <ul className='flex flex-col gap-4'>
              <li className='flex items-center'>
                <span className='text-gray-900 text-base leading-[150%] p-[10px] mr-4'>1</span>
                <p className='text-sm font-medium leading-[150%] text-gray-900'>{t('step1')}</p>
              </li>
              <li className='flex items-center'>
                <span className='text-gray-900 text-base leading-[150%] p-[10px] mr-4'>2</span>
                <p className='text-sm font-medium leading-[150%] text-gray-900'>{t('step2')}</p>
              </li>
              <li className='flex items-center'>
                <span className='text-gray-900 text-base leading-[150%] p-[10px] mr-4'>3</span>
                <p className='text-sm font-medium leading-[150%] text-gray-900'>{t('step3')}</p>
              </li>
              <li className='flex items-center'>
                <span className='text-gray-900 text-base leading-[150%] p-[10px] mr-4'>4</span>
                <p className='text-sm font-medium leading-[150%] text-gray-900'>{t('step4')}</p>
              </li>
              <li className='flex items-center'>
                <span className='text-gray-900 text-base leading-[150%] p-[10px] mr-4'>5</span>
                <p className='text-sm font-medium leading-[150%] text-gray-900'>{t('step5')}</p>
              </li>
            </ul>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
