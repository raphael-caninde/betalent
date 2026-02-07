'use client'

import { Button, Input, SectionBox, Spinner } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import Script from 'next/script'

import { ElevioCategories, FormKeys, Modals } from '@/constants'
import { Label } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { ElevioModal } from '@/components/molecules'
import ExceededModal from '../../ExceededModal'
import { DomainSchema } from '@/schemas'
import { useLocale } from '@/hooks'

export default function Body () {
  const t = useTranslations('CreateDomain.Body')
  const t2 = useTranslations('SchemaErrors')
  const t3 = useTranslations('CreateDomain')

  const {
    domain: { create },
  } = useSnapshot(globalStore)
  const { locale } = useLocale()
  const router = useRouter()

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(DomainSchema.createDomain),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const resellerResponse = await globalActions.domain.resellerClubSubdomain({
      name: data.domain,
    })

    if (resellerResponse.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Domains', ...resellerResponse },
      })
      return
    }

    if (resellerResponse.status === 200) {
      const response = await globalActions.domain.getEntriData({
        subdomain: data.domain,
      })

      window.entri.showEntri({
        ...response,
        prefilledDomain: data.domain,
        locale,
      })
    } else if (resellerResponse.status === 201) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push('/domains')
    } else {
      globalActions.toast.open({ type: 'error' })
    }
  })

  useEffect(() => {
    async function handleOnEntriClose (event) {
      if (event.detail.success) {
        const { isSuccess } = await globalActions.domain.create({
          name: event.detail.domain,
        })

        if (isSuccess) {
          globalActions.toast.open({
            title: t('Toast.title'),
            description: t('Toast.description'),
            type: 'success',
          })
          router.push('/domains')
          return
        }
      }

      globalActions.toast.open({ type: 'error' })
    }

    if (window && create.payload) {
      window.addEventListener('onEntriClose', handleOnEntriClose, false)
    }

    return () => {
      if (window) {
        window.removeEventListener('onEntriClose', handleOnEntriClose, false)
      }
    }
  }, [create.payload])

  return (
    <>
      <form
        id={FormKeys.CREATE_DOMAIN}
        onSubmit={onSubmit}
        className="w-full flex flex-col gap-8"
      >
        <Script type="text/javascript" src="https://cdn.goentri.com/entri.js" />
        <SectionBox.Assembled title={t('title')} subtitle={t('subtitle')}>
          <div className="w-full flex flex-wrap gap-4 justify-between max-w-[830px]">
            <div className="w-full">
              <div className="flex gap-1 items-center">
                <Label htmlFor="domain" className="mb-0">
                  {t('subdomainLabel')}
                </Label>
                {/* <ElevioTooltip side='right bottom' articleId={86} /> */}
              </div>

              <div className="flex mt-4">
                <Input.Field
                  id="path"
                  placeholder="www.dominio.com"
                  maxLength={undefined}
                  {...register('domain', {
                    onChange: (e) => {
                      const value = e.target.value
                        ?.normalize('NFD')
                        ?.replace(/[\u0300-\u036f]/g, '')
                        ?.replaceAll(' ', '-')
                        ?.toLowerCase()
                      setValue('domain', value)
                      globalActions.domain.setCreating()
                    },
                  })}
                  error={errors?.domain && t2(errors?.domain?.message)}
                />
              </div>
            </div>
          </div>
        </SectionBox.Assembled>
        <div className="flex w-full justify-end">
          <Button
            type="submit"
            disabled={create.isLoading || !create.creating}
            className="!px-4 text-sm min-w-[266px] flex justify-center"
            form={FormKeys.CREATE_DOMAIN}
          >
            {create.isLoading ? <Spinner className="w-5 h-5" /> : t3('save')}
          </Button>
        </div>
        <ElevioModal category="Domínios" categoryId={ElevioCategories.DOMAIN} />
      </form>
      <ExceededModal />
    </>
  )
}
