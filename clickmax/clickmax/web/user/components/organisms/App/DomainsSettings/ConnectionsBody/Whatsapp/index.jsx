'use client'

import { Button, Icons, TextArea, Typography } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import { cn } from '@/utils/classnames'
import { connectionsActions } from '@/store/ducks/connections'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { useForm } from 'react-hook-form'
import { useParams } from 'next/navigation'
import { StepsIntegration } from '@/constants'
import { useEffect, useState } from 'react'
import { domainActions } from '@/store/ducks/domain'
import { useErrors } from '@/hooks'
import { InternationalPhoneInput, SectionBox } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { DomainSchema } from '@/schemas'

const whatsappIcons = ['whatsapp-green', 'whatsapp-white', 'whatsapp-black']

const getFileNameFromUrl = url =>
  url.substring(url.lastIndexOf('/') + 1, url.lastIndexOf('.'))

const option = 'w-full rounded border border-gray-300 p-2 flex items-center justify-center'
const activeOption = 'bg-gray-100 border-primary-800'

export default function Whatsapp () {
  const t = useTranslations('DomainSetting.Connections.Data.Whatsapp')
  const { domainId } = useParams()
  const { domain, connections } = useSnapshot(globalStore)
  const [country, setCountry] = useState('BR')

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)
  const currentStep = StepsIntegration.WHATSAPP
  const whatsappSettings = domain.show.data?.options?.whatsapp

  const {
    handleSubmit,
    formState: { errors },
    register,
    watch,
    setValue,
  } = useForm({
    mode: 'all',
    resolver: zodResolver(DomainSchema.whatsappIntegration),
    defaultValues: {
      message: whatsappSettings?.message || '',
      number: whatsappSettings?.number || '',
      icon: whatsappSettings?.iconUrl
        ? getFileNameFromUrl(whatsappSettings?.iconUrl).replace('.png', '')
        : whatsappIcons[0],
      position: whatsappSettings?.position || 'bottom-right',
    },
  })

  const iconName = watch('icon')
  const position = watch('position')

  useEffect(() => {
    globalActions.domain.show({ domainId })
  }, [domain.edit.isSuccess])

  const onSubmit = handleSubmit(async ({ icon, position, ...data }) => {
    const options = {
      ...domain.show.data?.options,
      whatsapp: {
        ...data,
        iconUrl: `https://cdn.clickmax.io/images/${icon}.png`,
        position,
      }
    }

    const { isSuccess, error } = await globalActions.domain.edit({ domainId, options, projectId: domain.show.data?.projectId, pageId: domain.show.data?.pageId })

    if (!isSuccess) {
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })

      return
    }

    connectionsActions.setEdit(currentStep, false)
    connectionsActions.setActive(currentStep, true)

    globalActions.toast.open({ title: t('Toast.title'), description: t('Toast.description'), type: 'success' })
  })

  const deleteIntegration = async () => {
    const options = { ...domain.show.data?.options, whatsapp: null }

    const { isSuccess, error } = await globalActions.domain.edit({ domainId, options, projectId: domain.show.data?.projectId, pageId: domain.show.data?.pageId })

    if (!isSuccess) {
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
      return
    }

    globalActions.toast.open({ title: t('Toast.remove'), description: t('Toast.description'), type: 'success' })
    connectionsActions.setActive(currentStep, false)
    connectionsActions.setStep(StepsIntegration.LIST_ALL)
    domainActions.resetShow()
  }

  return (
    <div className='w-full max-w-[1104px]'>
      <SectionBox.Assembled title={ <button type='button' className='text-primary-max flex gap-2 text-sm font-bold mb-8'
            onClick={() => {
              connectionsActions.setStep(StepsIntegration.LIST_ALL)
              connectionsActions.setEdit(currentStep, false)
            }}
          >
            <Icons.Arrow className='stroke-primary-max' />
            <span>{t('return')}</span>
          </button>}>
        <div className='w-full'>
          <div className="w-full flex gap-6 ">
            <div className="flex flex-col w-[128px] min-w-[128px] h-[128px] rounded border border-details-line p-4 items-center justify-center">
              <img src={`/images/logo-connections/${currentStep}.png`} className={cn('w-[80px] h-[80px]')} />
            </div>
            <div className='flex flex-col'>
              <Typography.Body size="sm" className="text-heading font-bold">{t('title')}</Typography.Body>
              <ol className='text-subtitle text-sm list-decimal pl-4 pt-2'>
                <li>{t('list1')}</li>
                <li>{t('list2')}</li>
                <li>{t('list3')}</li>
              </ol>
            </div>
          </div>

            {connections.serviceList[currentStep].isActive && !connections.serviceList[currentStep].edit
              ? (
                <>
                  <div className="w-full flex gap-6 mt-10 mb-6">
                    <div className='flex flex-col w-[128px] min-w-[128px]'>
                      <Typography.Body size="sm" className="text-subtitle font-bold">{t('inputNumber')}</Typography.Body>
                    </div>
                    <div className="flex flex-wrap">
                      <Typography.Body size="xs" className="max-w-[634px] text-heading font-bold overflow-wrap break-words">
                        {whatsappSettings?.number}
                      </Typography.Body>
                    </div>
                  </div>

                  <div className="h-px border-t border-dashed border-details-line" />

                  <div className='flex justify-end gap-2 mt-6 mb-12'>
                    <Button className="btn btn-outlined"
                      onClick={() => { connectionsActions.setEdit(currentStep, true) }}
                      >
                      {t('edit')}
                    </Button>
                    <Button className='btn btn-outlined'
                      onClick={deleteIntegration}
                    >
                      {t('delete')}
                    </Button>
                  </div>

                </>
                )
              : (
              <>
                <form onSubmit={onSubmit}>
                  <div>
                    <div className='mt-10'>
                      <Typography.Body size="sm" className="text-heading font-bold mb-2">{t('inputNumber')}</Typography.Body>
                      <InternationalPhoneInput
                          selectedItem={watch('number')}
                          setCountry={setCountry}
                          setSelectedItem={(value) => {
                            setValue('number', value)
                          }}
                          country={country}
                          hasError={!!errors.number?.message}
                      />
                    </div>

                    <div className='mt-8'>
                      <Typography.Body size="sm" className="text-heading font-bold">{t('inputMessage')}</Typography.Body>
                      <TextArea
                        {...register('message')}
                        maxLength={undefined}
                        defaultValue={domain.show.data?.options?.whatsapp?.message}
                        className="mt-2 h-[116px]"
                        placeholder={t('inputMessagePlaceholder')}
                      />
                    </div>

                    <div className='mt-8'>
                      <Typography.Body size="sm" className="text-heading font-bold mb-2">{t('inputIcon')}</Typography.Body>

                      <div className='flex gap-2 w-full'>
                        {whatsappIcons.map((currentIcon) => {
                          const selected = currentIcon === iconName

                          return (
                            <button type="button" key={currentIcon} onClick={() => setValue('icon', currentIcon)} aria-selected={selected} className={cn('max-w-[143px]', option, { [activeOption]: selected })}>
                              <img
                                src={`https://cdn.clickmax.io/images/${currentIcon}.png`}
                                className='h-6 w-6'
                              />
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className='mt-8'>
                      <Typography.Body size="sm" className="text-heading font-bold mb-2">{t('inputPosition')}</Typography.Body>

                      <div className='flex gap-2 w-full'>
                          <button type="button" onClick={() => setValue('position', 'bottom-left')} aria-selected={position === 'bottom-left'} className={cn('max-w-max gap-2 text-sm font-semibold text-gray-800', option, { [activeOption]: position === 'bottom-left' })}>
                            <Icons.BottomLeft />
                            {t('bottomLeft')}
                          </button>
                          <button type="button" onClick={() => setValue('position', 'bottom-right')} aria-selected={position === 'bottom-right'} className={cn('max-w-max gap-2 text-sm font-semibold text-gray-800', option, { [activeOption]: position === 'bottom-right' })}>
                            {t('bottomRight')}
                            <Icons.BottomRight />
                          </button>
                      </div>
                    </div>

                    <div className='flex justify-end gap-2 mt-4 mb-12'>
                      <Button className="btn btn-outlined"
                        onClick={() => {
                          if (connections.serviceList[currentStep].isActive) {
                            return connectionsActions.setEdit(currentStep, false)
                          }
                          connectionsActions.setStep(StepsIntegration.LIST_ALL)
                          connectionsActions.setEdit(currentStep, false)
                        }}
                      >
                        {t('cancel')}
                      </Button>
                      <Button className='btn btn-primary'
                        type="submit"
                      >{t('save')}
                      </Button>
                    </div>
                  </div>

                </form>
              </>
                )
          }
        </div>
      </SectionBox.Assembled>
    </div>
  )
}
