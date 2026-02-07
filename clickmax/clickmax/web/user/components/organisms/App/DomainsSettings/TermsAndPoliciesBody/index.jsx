'use client'

import { Typography } from '@/components/atoms'
import { ElevioCategories, FormKeys } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'
import { DomainSchema } from '@/schemas'
import { useErrors } from '@/hooks'
import { ElevioModal } from '@/components/molecules'
import { Label, SectionBox, TextArea } from '@clickmax/ui'
import TermsAndPoliciesFooter from '../TermsAndPoliciesFooter'

export default function Body () {
  const t = useTranslations('DomainSetting.Terms')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { domainId } = useParams()
  const { domain } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.domain.show({ domainId })
  }, [domain.refetch])

  const {
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(DomainSchema.updateTerms),
    mode: 'all',
  })

  useEffect(() => {
    if (domain.show.data) {
      setValue('privacy', domain.show.data?.options?.privacy)
      setValue('cookies', domain.show.data?.options?.cookies)
      setValue('terms', domain.show.data?.options?.terms)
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
    <div className='w-full max-w-[1104px] flex flex-col gap-8'>
      <form
        id={FormKeys.EDIT_DOMAIN_TERMS}
        onSubmit={onSubmit}
        className="flex items-start gap-28"
      >
        <SectionBox.Assembled title={t('Data.title')} subtitle={t('Data.description')}>
          <div className="w-full flex flex-col gap-8">
            <div className="w-full">
              <Label htmlFor="privacy">{t('Data.privacyLabel')}</Label>
              <TextArea
                size='medium'
                id="privacy"
                error={errors.privacy?.message}
                className="mt-2"
                defaultValue={domain.show.data?.options?.privacy}
                onValueChange={(value) => {
                  setValue('privacy', value)
                  globalActions.domain.setEdited()
                }}
              />
            </div>
            <div className="w-full">
              <Label htmlFor="cookies">{t('Data.cloakerLabel')}</Label>
              <TextArea
                size='medium'
                id="cookies"
                error={errors.cookies?.message}
                className="mt-2"
                defaultValue={domain.show.data?.options?.cookies}
                onValueChange={(value) => {
                  setValue('cookies', value)
                  globalActions.domain.setEdited()
                }}
              />
            </div>
            <div className="w-full">
              <Label htmlFor="terms">{t('Data.termsLabel')}</Label>
              <TextArea
                size='medium'
                id="terms"
                error={errors.terms?.message}
                className="mt-2"
                defaultValue={domain.show.data?.options?.terms}
                onValueChange={(value) => {
                  setValue('terms', value)
                  globalActions.domain.setEdited()
                }}
              />
            </div>
          </div>
        </SectionBox.Assembled>
      </form>
      <Typography.Body size="xs" className="text-subtitle">{t('Data.info')}</Typography.Body>
      <TermsAndPoliciesFooter />
      <ElevioModal category="Domínios" categoryId={ElevioCategories.DOMAIN}/>
    </div>
  )
}
