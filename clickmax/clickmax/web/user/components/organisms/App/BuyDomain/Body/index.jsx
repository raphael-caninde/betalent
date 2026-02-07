'use client'

import { Icons, Typography } from '@/components/atoms'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { DomainSchema } from '@/schemas'
import { FormKeys, Modals } from '@/constants'
import { useLocale } from '@/hooks'
import Script from 'next/script'
import { useRouter } from 'next/navigation'
import { globalActions, globalStore } from '@/store'
import { useTranslations } from 'next-intl'
import ExceededModal from '../../ExceededModal'
import { Input, Label, SectionBox, Select } from '@clickmax/ui'
import { cn } from '@/utils/classnames'

export default function Body () {
  const t = useTranslations('BuyDomain.Body')

  const {
    filter: { refetch, projects },
    domain: { create },
  } = useSnapshot(globalStore)
  const { locale } = useLocale()
  const router = useRouter()

  const {
    handleSubmit,
    register,
    formState: { errors },
    setValue,
  } = useForm({
    resolver: zodResolver(DomainSchema.create),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const prefilledDomain = !data.domain.includes('www.') ? `${data.subdomain}.${data.domain}` : data.domain
    const response = await globalActions.domain.getEntriData(data)

    if (response.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Domains', ...response },
      })
      return
    }

    window.entri.purchaseDomain({
      ...response,
      sellVersion: 'v3',
      prefilledDomain,
      locale,
    })
  })

  useEffect(() => {
    globalActions.filter.getProjects()
    setValue('subdomain', 'www')
  }, [refetch])

  useEffect(() => {
    async function handleOnEntriClose (event) {
      if (event.detail.success) {
        const { isSuccess } = await globalActions.domain.create({
          projectId: create.payload.projectId,
          name: event.detail.domain,
        })

        if (isSuccess) {
          globalActions.toast.open({
            title: t('Toast.title'),
            description: t('Toast.description'),
            type: 'success',
          })
          router.push('/domains')
        }
      }

      if (event.detail.lastStatus === 'EXIT_WITH_ERROR') {
        globalActions.toast.open({ type: 'error' })
      }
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
    <form
      id={FormKeys.CREATE_DOMAIN}
      onSubmit={onSubmit}
      className="flex flex-col gap-8"
    >
      <Script
        type="text/javascript"
        src="https://cdn.goentri.com/entri.js"
      ></Script>
      <SectionBox.Assembled title={t('title')} subtitle={t('subtitle')}>
        <div className="w-full">
          <Label>{t('projectLabel')}</Label>
          <Select.Root
            items={projects}
            onSelectedItemChange={({ selectedItem }) => {
              setValue('project', selectedItem.value)
            }}
          >
            <div className="relative menu-scroll w-full">
              <Select.Button
                placeholder={t('projectPlaceholder')}
                hasError={'project' in errors}
                className={cn(
                  'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
                )}
              >
                {({ isOpen, selectedItem, placeholder }) => {
                  return (
                    <>
                      <p className="text-sm font-medium">
                        {selectedItem ? selectedItem?.name : placeholder}
                      </p>
                      {
                        <Icons.ArrowDown
                          width={16}
                          height={16}
                          className={cn(
                            'stroke-subtitle',
                            !isOpen
                              ? 'rotate-0 transition-transform'
                              : 'rotate-180 transition-transform'
                          )}
                        />
                      }
                    </>
                  )
                }}
              </Select.Button>
              <Select.List className="bg-white border rounded-3xl max-h-[250px] mt-2 p-0">
                {({ highlightedIndex, getItemProps, items }) => (
                  <>
                    {items.map((item, index) => (
                      <li
                        className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                        key={item.value}
                        data-state={
                          highlightedIndex === index ? 'selected' : 'unselected'
                        }
                        {...getItemProps({
                          item: { id: item.name, value: item.value },
                          index,
                        })}
                      >
                        <div className="w-full text-start">
                          <p className="text-heading text-sm font-semibold">
                            {item.name}
                          </p>
                        </div>
                        {item.active && (
                          <Icons.CheckCircle
                            width={16}
                            height={16}
                            className="fill-primary-500"
                          />
                        )}
                      </li>
                    ))}
                  </>
                )}
              </Select.List>
            </div>
          </Select.Root>
          {projects?.length === 0 && (
            <span className="flex gap-1 pt-1">
              <Icons.ExclamationCircle
                width={16}
                height={16}
                className="transition-colors stroke-[#7A8696]"
              />
              <Typography.Body size="xs" className="font-semibold">
                {t('info')}
              </Typography.Body>
            </span>
          )}
        </div>
      </SectionBox.Assembled>
      <SectionBox.Assembled title={t('data')} subtitle={t('dataInfo')}>
        <div className="w-full flex flex-wrap justify-between max-w-[634px]">
          <div className="w-full max-w-[352px]">
            <Label htmlFor="domain" required>
              {t('domainLabel')}
            </Label>
            <Input.Field
              className="mt-2"
              id="name"
              {...register('domain')}
              error={'domain' in errors}
            />
          </div>
        </div>
      </SectionBox.Assembled>
      <ExceededModal />
    </form>
  )
}
