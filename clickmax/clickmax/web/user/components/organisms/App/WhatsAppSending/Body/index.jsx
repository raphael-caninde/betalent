'use client'

import { Modals } from '@/constants'
import { Button, Icons, Label, SectionBox, Select } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import ModalSettings from '../ModalSettings'
import { cn } from '@/utils/classnames'
import InstanceRequiredModal from '../../../../molecules/InstanceRequiredModal'

export default function Body () {
  const t = useTranslations('WhatsAppSending.Body')

  const router = useRouter()

  const [selectedNumber, setSelectedNumber] = useState()
  const [hasErrorInstanceNumber, setHasErrorInstanceNumber] = useState(false)

  const { projectSlug, messageId } = useParams()

  const {
    whatsAppMessage: {
      showPhoneInstances,
      showQrCodeInstance,
      listInstances,
    },
  } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.whatsAppMessage.showPhoneInstances()
    globalActions.whatsAppMessage.listInstances()
  }, [])

  const registerNewNumber = async () => {
    const instances = listInstances.data ?? []

    if (!instances.length) {
      return globalActions.modal.open({ id: Modals.INSTANCE_REQUIRED_MODAL })
    }

    const allocations = showPhoneInstances.data ?? []
    if (instances.length !== allocations.length) {
      return globalActions.modal.open({
        id: Modals.CONFIG_WHATSAPP,
        info: { allocations }
      })
    }

    globalActions.toast.open({
      type: 'error',
      title: t('Toast.titleMaxInstances'),
      description: t('Toast.descriptionMaxInstances'),
    })
  }

  const onSubmit = async (e) => {
    e.preventDefault()

    if (!selectedNumber) {
      setHasErrorInstanceNumber(true)
      return
    }

    const data = { messageId, changeWhatsAppInstanceAllocationIdBody: selectedNumber.id }

    const { isSuccess } = await globalActions.whatsAppMessage.registerInstance(data)

    if (isSuccess) {
      const { isSuccess: isSendSuccess, message } = await globalActions.whatsAppMessage
        .send({ messageId, sendMessageBody: { extraLeadIds: [], extraListIds: [] } })

      if (isSendSuccess) {
        globalActions.toast.open({
          title: t('Toast.title'),
          description: t('Toast.description'),
          type: 'success',
        })

        router.push(`/projects/${projectSlug}/automations/messages`)
        return
      }

      globalActions.toast.open({
        title: t('Toast.errorTitle'),
        description: t(`Toast.${message}`),
        type: 'error',
      })
      return
    }

    globalActions.toast.open({ type: 'error' })
  }

  return (
    <form onSubmit={onSubmit} className='flex flex-col gap-8 mt-10'>
      <SectionBox.Assembled title={t('title')} subtitle={t('description')}>
        <div className='flex justify-between items-end gap-5 mb-10'>
          <div className='w-full flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>{t('telephoneLabel')}</Label>
            <div className='w-full flex gap-10'>
              <Select.Root
                items={showPhoneInstances?.data?.map(instance => ({ id: instance.id, value: instance.phoneNumber }))}
                onSelectedItemChange={({ selectedItem }) => {
                  setHasErrorInstanceNumber(false)
                  setSelectedNumber(selectedItem)
                }}
              >
                <div className='relative w-full max-w-[488px]'>
                  <Select.Button
                    className={cn('bg-white border border-gray-400 rounded-full py-[11px] px-6 items-center', showPhoneInstances?.data?.length === 0 && 'cursor-not-allowed hover:border-gray-400')}
                    placeholder={t('selectPlaceholder')}
                    hasError={hasErrorInstanceNumber}
                  >
                    {({ selectedItem, isOpen, items, placeholder }) => (
                      <>
                        <div className='flex w-full items-center gap-2 truncate'>
                          <p className='cm-select-text-button'>
                            {selectedItem ? selectedItem.value : placeholder}
                          </p>
                        </div>
                        {(isOpen && items.length > 0) ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                      </>
                    )}
                  </Select.Button>
                  <Select.List className={cn('absolute mt-[8px] max-h-[232px] rounded-3xl border border-gray-400 bg-white p-0 transition-all', showPhoneInstances?.data?.length === 0 && 'hidden')}>
                    {({ highlightedIndex, getItemProps, items }) =>
                      items.map((item, index) => {
                        return (
                          <li
                            className='cm-select-item truncate px-4 py-6'
                            value={item.value}
                            key={item.id}
                            data-state={
                              highlightedIndex === index ? 'selected' : 'unselected'
                            }
                            {...getItemProps({
                              item: { id: item.id, value: item.value },
                              index,
                            })}
                          >
                            {item.value}
                          </li>
                        )
                      })
                    }
                  </Select.List>
                </div>
              </Select.Root>
              <button type='button'
                className='btn-outlined border-none text-primary-800'
                onClick={registerNewNumber}
                disabled={showQrCodeInstance.isLoading}
              >
                {t('addNewTelephone')}
              </button>
            </div>
          </div>
        </div>
      </SectionBox.Assembled>
      <div className='flex w-full mt-8 border-none justify-end gap-2'>
        <Button asChild className="btn-outlined min-w-[166px] border-none text-primary-800">
          <Link href={`/projects/${projectSlug}/automations/messages`}>
            {t('cancel')}
          </Link>
        </Button>

        <Button
          type='submit'
          className="btn-primary min-w-[288px]"
        >
          {t('continue')}
        </Button>
      </div>
      <ModalSettings />
      <InstanceRequiredModal />
    </form>
  )
}
