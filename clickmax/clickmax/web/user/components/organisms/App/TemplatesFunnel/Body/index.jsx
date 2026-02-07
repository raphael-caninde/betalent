'use client'

import { ElevioModal, FunnelCard, SideTabItem } from '@/components/molecules'
import funnelTypes from '@clickmax/config/funnelTypes.js'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Preview from '../Preview'
import { globalActions, globalStore } from '@/store'
import { ElevioCategories, Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { Skeleton } from '@/components/atoms'
import { countTemplates } from '@/utils/countTemplates'
import { useTranslations } from 'next-intl'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'

export default function Body () {
  const t = useTranslations('TemplatePages.Body')
  const f = useTranslations('FunnelTypes')

  const tabs = [
    { name: t('all'), value: 'Todos' },
    ...Object.entries(funnelTypes).map(([key]) => ({
      name: f(key),
      value: key,
    })),
  ]

  const { projectSlug } = useParams()
  const router = useRouter()
  const [selectedType, setSelectedType] = useState('Todos')

  const { listTemplates } = useSnapshot(globalStore.funnel)

  function handleSelect (funnel) {
    let url = `/projects/${projectSlug}/funnels/templates/create`

    triggerGTagEvent('click', {
      event_label: 'CTA da escolha do template ',
      event_category: 'funnel',
    })

    if (funnel.type !== 'blank') {
      triggerGTagEvent('click', {
        event_label: 'CTA de funil em branco',
        event_category: 'funnel',
      })
      url += `?id=${funnel.id}`
    }

    router.push(url)
  }

  function handlePreview (funnel) {
    globalActions.modal.open({ id: Modals.FUNNEL_PREVIEW, info: funnel })
  }

  const templates = [
    { id: 'blank', blank: true, type: 'blank' },
    ...listTemplates.data,
  ]

  useEffect(() => {
    globalActions.funnel.listTemplates()
  }, [])

  return (
    <>
      <div className="fixed p-[12px] pt-[24px] bg-[#FFF] w-full max-w-[259px] flex flex-col gap-6 max-h-min overflow-auto rounded-2xl">
        <p className="text-[ #363940] font-semibold text-lg leading-7">
          {t('title')}
        </p>
        <div className='w-full'>
          <ul className="flex flex-col gap-2 pl-2">
            {tabs.map((props) => {
              const { value } = props
              const selected = value === selectedType
              const count = countTemplates(value, templates)

              return (
                <SideTabItem
                  key={value}
                  selected={selected}
                  count={count}
                  onClick={() => {
                    if (value === selectedType) {
                      return
                    }

                    setSelectedType(value)
                  }}
                  {...props}
                />
              )
            })}
          </ul>
        </div>
      </div>

      <div className="ml-[274px] pb-24">
        {listTemplates.firstLoading
          ? (
            <Skeleton.TemplatesCards
              repeat={26}
              className="rounded-[4px] h-[268px] w-full max-w-[258px]"
            />
            )
          : (
            <ul className="w-full flex flex-wrap gap-6">
              {templates
                .filter((template) => {
                  if (selectedType === 'Todos') {
                    return true
                  }

                  return template.type === selectedType || template.type === 'blank'
                })
                .map((funnel) => {
                  return (
                    <FunnelCard
                      key={funnel.id}
                      {...funnel}
                      onSelect={() => handleSelect(funnel)}
                      onPreview={() => handlePreview(funnel)}
                    />
                  )
                })}
            </ul>
            )}
      </div>

        <ElevioModal category="Funil" categoryId={ElevioCategories.FUNNEL} className='mt-0' />
      <Preview handleSelect={handleSelect} />
    </>
  )
}
