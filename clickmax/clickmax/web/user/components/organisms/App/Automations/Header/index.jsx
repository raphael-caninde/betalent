'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { Button, Tabs } from '@clickmax/ui'
import Link from 'next/link'
import SelectMessageModal from './SelectMessageModal'
import { Header } from '../..'
import { useRouter } from '@/hooks'
import { cn } from '@/utils/classnames'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { Icons } from '@/components/atoms'

export default function LocalHeader () {
  const t = useTranslations('Automations.Header')
  const tTab = useTranslations('Automations.Tab')
  const { projectSlug } = useParams()
  const { isAutomations, isMessages, isTemplates, isArchived } = useRouter()

  const {
    user: { profile },
  } = useSnapshot(globalStore)

  return (
    <>
      <Header
        title={t('automations')}
      />

      <div className='w-full flex justify-between gap-6 mb-12 bg-gray-100 rounded-2xl p-8'>
        <div className='w-full rounded-2xl flex justify-between bg-white min-h-[264px] max-w-[626px]'>
          <div className='px-6 py-8 flex flex-col justify-between'>
            <div className='w-full flex flex-col gap-8'>
              <p className='text-[22px] font-semibold text-black-base'>{t('messagesTitle')}</p>
              <p className='text-base font-semibold text-gray-800'>{t('messagesDescription')}</p>
            </div>
            <Button className='px-16'>
              <Link href={`/projects/${projectSlug}/automations/messages/create`}>
                {t('createMessage')}
              </Link>
            </Button>
          </div>
        </div>

        <div className='w-full rounded-2xl flex justify-between bg-white min-h-[264px]'>
          <div className='px-6 py-8 flex flex-col gap-4'>
            <div className='w-full flex flex-col gap-8'>
              <p className='text-[22px] font-semibold text-black-base'>{t('workflowTitle')}</p>
              <p className='text-base font-semibold text-gray-800'>{t('workflowDescription')}</p>
            </div>
            <div className='px-6 py-4 flex flex-col gap-2 justify-between border border-[#D1F7E6] bg-[#EBFFF8] rounded-lg'>
              <b className='text-[#0CB983]'>{t('titleNotice')}</b>
              <span className='text-sm text-[#7A8696]'>{t('descriptionNotice')}</span>
            </div>
            <Button asChild className='px-16'>
              <Link href={`/projects/${projectSlug}/automations/create`}>
                {t('createWorkflow')}
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <SelectMessageModal />

      <Tabs.TabsGroup className='flex flex-row justify-between'>
        <div className='flex flex-row gap-10'>
          <Tabs.TabItem active={isAutomations && !isMessages && !isTemplates && !isArchived}>
            <Link href={`/projects/${projectSlug}/automations`}>{tTab('automations')}</Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isMessages}>
            <Link href={`/projects/${projectSlug}/automations/messages`}>
              {tTab('message')}
            </Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isTemplates} className={cn('hidden', {
            flex: profile?.template,
          })}>
            <Link href={`/projects/${projectSlug}/automations/templates`}>
              {tTab('template')}
            </Link>
          </Tabs.TabItem>
        </div>

        <Tabs.TabItem active={isArchived}>
          <Link href={`/projects/${projectSlug}/automations/archived`} className='text-[0.8em] font-semibold'>
            <div className='flex flex-row gap-2'>
              <Icons.Archive height={18} width={18} stroke="currentColor" />
              {tTab('archived')}
            </div>
          </Link>
        </Tabs.TabItem>
      </Tabs.TabsGroup>
    </>
  )
}
