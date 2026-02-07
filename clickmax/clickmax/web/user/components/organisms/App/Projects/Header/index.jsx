'use client'

import { useTranslations } from 'next-intl'
import { Tabs } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { globalStore } from '@/store'
import { Header } from '../..'
import { useRouter } from '@/hooks'

export default function LocalHeader () {
  const t = useTranslations('Project.Header')

  const { isProjects, isProjectsAffiliated } = useRouter()

  const {
    user: { profile },
  } = useSnapshot(globalStore)

  const title = t('title')

  return (
    <>
      <Header
        title={title}
      />
      <div className={'tabs-container'}>
        <Tabs.TabsGroup>
          <Tabs.TabItem active={isProjects && !isProjectsAffiliated}>
            <Link href='/projects'>{t('myProjects')}</Link>
          </Tabs.TabItem>
          {profile?.flags?.affiliatesV2Enabled && (
            <Tabs.TabItem active={isProjectsAffiliated}>
              <Link href='/projects/affiliated'>{t('projectsAffiliated')}</Link>
            </Tabs.TabItem>
          )}
        </Tabs.TabsGroup>
      </div>
    </>
  )
}
