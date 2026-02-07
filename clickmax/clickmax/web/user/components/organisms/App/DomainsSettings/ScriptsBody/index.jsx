'use client'

import { Label, TextArea } from '@/components/atoms'
import { ElevioModal } from '@/components/molecules'
import { ElevioCategories, FormKeys } from '@/constants'
import { useErrors } from '@/hooks'
import { DomainSchema } from '@/schemas'
import { globalActions, globalStore } from '@/store'
import { SectionBox } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import ScriptsFooter from '../ScriptsFooter'

export default function Body () {
  const t = useTranslations('DomainSetting.Scripts')
  const t2 = useTranslations('SchemaErrors')

  const { domainId } = useParams()
  const { domain } = useSnapshot(globalStore)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  useEffect(() => {
    globalActions.domain.show({ domainId })
  }, [domain.refetch])

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(DomainSchema.updateScripts),
    mode: 'all',
  })

  useEffect(() => {
    if (domain.show.data) {
      setValue('scripts', domain.show.data?.options?.scripts)
      setValue('scriptsHead', domain.show.data?.options?.scriptsHead)
    }
  }, [])

  const onSubmit = handleSubmit(async (data) => {
    const options = { ...domain.show.data?.options, ...data }

    const { isSuccess, error } = await globalActions.domain.edit({ domainId, options, projectId: domain.show.data?.projectId, pageId: domain.show.data?.pageId })

    if (!isSuccess) {
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })

      return
    }

    globalActions.toast.open({ title: t('Toast.title'), description: t('Toast.description'), type: 'success' })
  })

  return (
    <>
      <form
        id={FormKeys.EDIT_DOMAIN_SCRIPT}
        onSubmit={onSubmit}
        className="flex items-start gap-28"
      >
        <SectionBox.Assembled title={t('Data.title')} subtitle={t('Data.description')}>
          <div className="w-full flex flex-wrap gap-[24px] max-w-[634px]">
            <div className="w-full">
              <Label htmlFor="scriptsHead">{t('Data.scriptsHead')}</Label>
              <TextArea
                {...register('scriptsHead')}
                defaultValue={domain.show.data?.options?.scriptsHead}
                error={errors.scriptsHead && t2(errors.scriptsHead?.message)}
                className="mt-2 h-[240px] rounded-2xl"
                id="scriptsHead"
                onChange={() => {
                  globalActions.domain.setEdited()
                }}
              />
            </div>
            <div className="w-full">
              <Label htmlFor="scripts">{t('Data.script')}</Label>
              <TextArea
                {...register('scripts')}
                defaultValue={domain.show.data?.options?.scripts}
                error={errors.scripts && t2(errors.scripts?.message)}
                className="mt-2 h-[240px] rounded-2xl"
                id="scripts"
                onChange={() => {
                  globalActions.domain.setEdited()
                }}
              />
            </div>
          </div>
        </SectionBox.Assembled>
      </form>
      <ScriptsFooter />
      <ElevioModal category="Domínios" categoryId={ElevioCategories.DOMAIN}/>
    </>
  )
}
