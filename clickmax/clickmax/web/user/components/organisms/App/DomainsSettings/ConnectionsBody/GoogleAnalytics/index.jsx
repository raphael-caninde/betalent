'use client'

import { Icons, Typography } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import { cn } from '@/utils/classnames'
import { connectionsActions } from '@/store/ducks/connections'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { useForm } from 'react-hook-form'
import { useParams } from 'next/navigation'
import { StepsIntegration } from '@/constants'
import { useEffect } from 'react'
import { domainActions } from '@/store/ducks/domain'
import { useErrors } from '@/hooks'
import { Button, SectionBox, TextArea } from '@clickmax/ui'

export default function GoogleAnalytics () {
  const t = useTranslations('DomainSetting.Connections.Data.MetaGoogleAnalytics')
  const { domainId } = useParams()
  const { domain, connections } = useSnapshot(globalStore)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const currentStep = StepsIntegration.METAGOOGLEANALYTICS

  const {
    handleSubmit,
    register,
  } = useForm({
    mode: 'all',
  })

  useEffect(() => {
    globalActions.domain.show({ domainId })
  }, [domain.edit.isSuccess])

  const onSubmit = handleSubmit(async (data) => {
    const options = { ...domain.show.data?.options, ...data }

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
    const options = { ...domain.show.data?.options, metaGoogleAnalytics: null }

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
      <SectionBox.Assembled title={<button type='button' className='text-primary-max flex gap-2 text-sm font-bold mb-8'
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
                <li>{t('list4')}</li>
                <li>{t('list5')}</li>
                <li>{t('list6')}</li>
                <li>{t('list7')}</li>
              </ol>
            </div>
          </div>
          {connections.serviceList[currentStep].isActive && !connections.serviceList[currentStep].edit
            ? (
              <>
                <div className="w-full flex gap-6 mt-10 mb-6">
                  <div className='flex flex-col w-[128px] min-w-[128px]'>
                    <Typography.Body size="sm" className="text-subtitle font-bold">{t('inputLabel')}</Typography.Body>
                  </div>
                  <div className="h-px border-t border-details-line" />
                  <div className="flex flex-wrap">
                    <Typography.Body size="xs" className="max-w-[634px] text-heading font-bold overflow-wrap break-words">
                      {domain.show.data?.options?.metaGoogleAnalytics}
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
                  <div className='flex flex-col gap-8'>
                    <div className='flex flex-col gap-4 mt-8'>
                      <Typography.Body size="sm" className="text-heading font-bold">{t('inputLabel')}</Typography.Body>
                      <TextArea
                        {...register('metaGoogleAnalytics')}
                        maxLength={undefined}
                        defaultValue={domain.show.data?.options?.metaGoogleAnalytics}
                        size='medium'
                        id="metatag"
                        placeholder={t('inputPlaceholder')}
                      />
                    </div>
                    <div className='flex justify-end gap-2'>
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
