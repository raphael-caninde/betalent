'use client'

import { Skeleton } from '@/components/atoms'
import { ElevioModal, TemplateFunnelCard } from '@/components/molecules'
import CreateFunnelDrawer from '../CreateFunnelDrawer'
import { useParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Preview from '../Preview'
import { globalActions, globalStore } from '@/store'
import { ElevioCategories, Drawers } from '@/constants'
import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { modalActions } from '@/store/ducks/modal'
import { funnelFilters } from '@clickmax/config'
import { useSnapshot } from 'valtio'

export default function Body () {
  const templateFunnelsT = useTranslations('TemplateFunnels')

  const { projectSlug } = useParams()
  const router = useRouter()

  const {
    funnel: { listTemplates }
  } = useSnapshot(globalStore)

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

  const identifyGroup = (type) => {
    for (const [group, types] of Object.entries(funnelFilters)) {
      if (types[type]) {
        return group
      }
    }
    return null
  }

  const contactTemplates = listTemplates.data
    ?.filter(item => identifyGroup(item.type) === 'leadsOrContacts')
    .map(item => ({
      ...item,
      group: 'leadsOrContacts',
    }))

  const salesTemplates = listTemplates.data
    ?.filter(item => identifyGroup(item.type) === 'sales')
    .map(item => ({
      ...item,
      group: 'sales',
    }))

  const eventTemplates = listTemplates.data
    ?.filter(item => identifyGroup(item.type) === 'event')
    .map(item => ({
      ...item,
      group: 'event',
    }))

  const ticketTemplates = listTemplates.data
    ?.filter(item => identifyGroup(item.type) === 'highTicket')
    .map(item => ({
      ...item,
      group: 'highTicket',
    }))

  useEffect(() => {
    globalActions.funnel.listTemplates()
  }, [])

  return (
    <div className='flex w-[1276px] pt-12 flex-col items-center self-stretch gap-12'>
      <div className='flex w-full px-6 items-center justify-between self-stretch'>
        <h2 className='max-w-[603px] text-black-base text-2xl font-semibold leading-[140%] -tracking-[0.48px]'>
          {templateFunnelsT('Body.mainTitle')}
        </h2>

        <Button
          onClick={() => modalActions.open({ id: Drawers.CREATE_FUNNEL })}
          className='flex min-w-[288px] justify-center items-center'
        >
          {templateFunnelsT('Data.createButton')}
        </Button>
      </div>

      <hr className='flex w-full h-[1px] bg-gray-300' />

      {listTemplates.firstLoading &&
        (
          <div className='flex w-full items-start content-start gap-5 flex-wrap'>
            <Skeleton.TemplatesCards
              repeat={4}
              className="rounded-2xl flex min-h-[271px] max-h-[271px] max-w-[300px] min-w-[300px]"
            />
          </div>
        )
      }

      {contactTemplates.length > 0 && (
        <div className='flex flex-col w-full items-start gap-10'>
          <h3 className='px-6 flex w-full text-black-base text-2xl text-start font-semibold leading-[140%] -tracking-[0.48px]'>
            {templateFunnelsT('Body.contactSection')}
          </h3>

          <div className='flex w-full items-start content-start gap-5 flex-wrap'>
            {contactTemplates.map(template => (
              <TemplateFunnelCard
                key={template.id}
                title={template.type}
                name={template.name}
                description={template.description}
                type={template.group}
                category={template.category}
                steps={template.steps}
                onSelect={() => router.push(`/projects/${projectSlug}/funnels/templates/${template.id}`)}
              />
            ))}
          </div>
        </div>
      )
      }

      {salesTemplates.length > 0 && (
        <div className='flex flex-col w-full items-center gap-10'>
          <h3 className='px-6 flex w-full text-black-base text-2xl font-semibold leading-[140%] -tracking-[0.48px]'>
            {templateFunnelsT('Body.salesSection')}
          </h3>

          <div className='flex w-full items-start content-start gap-5 flex-wrap'>
            {salesTemplates.map(template => (
              <TemplateFunnelCard
                key={template.id}
                title={template.type}
                description={template.description}
                name={template.name}
                type={template.group}
                category={template.category}
                steps={template.steps}
                onSelect={() => router.push(`/projects/${projectSlug}/funnels/templates/${template.id}`)}
              />
            ))}
          </div>
        </div>

      )}

      {eventTemplates.length > 0 && (
        <div className='flex flex-col w-full items-center gap-10'>
          <h3 className='px-6 flex w-full text-black-base text-2xl font-semibold leading-[140%] -tracking-[0.48px]'>
            {templateFunnelsT('Body.eventSection')}
          </h3>

          <div className='flex w-full items-start content-start gap-5 flex-wrap'>
            {eventTemplates.map(template => (
              <TemplateFunnelCard
                key={template.id}
                title={template.type}
                description={template.description}
                type={template.group}
                name={template.name}
                category={template.category}
                steps={template.steps}
                onSelect={() => router.push(`/projects/${projectSlug}/funnels/templates/${template.id}`)}
              />
            ))}
          </div>
        </div>
      )}

      {ticketTemplates.length > 0 && (
        <div className='flex flex-col w-full items-center gap-10'>
          <h3 className='px-6 flex w-full text-black-base text-2xl font-semibold leading-[140%] -tracking-[0.48px]'>
            {templateFunnelsT('Body.ticketSection')}
          </h3>

          <div className='flex w-full items-start content-start gap-5 flex-wrap'>
            {ticketTemplates.map(template => (
              <TemplateFunnelCard
                key={template.id}
                title={template.type}
                description={template.description}
                type={template.group}
                name={template.name}
                category={template.category}
                steps={template.steps}
                onSelect={() => router.push(`/projects/${projectSlug}/funnels/templates/${template.id}`)}
              />
            ))}
          </div>
        </div>
      )}

      <Preview handleSelect={handleSelect} />

      <CreateFunnelDrawer />

      <ElevioModal category="Funil" categoryId={ElevioCategories.FUNNEL} className='mt-0' />
    </div>
  )
}
