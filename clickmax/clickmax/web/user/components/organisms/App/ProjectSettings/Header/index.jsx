'use client'

import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { Skeleton, Tabs } from '@clickmax/ui'
import { useEffect } from 'react'
import Link from 'next/link'

import { globalActions, globalStore } from '@/store'
import { useRouter } from '@/hooks'
import { Header } from '../..'
import { affiliatesActions } from '@/store/ducks/affiliates'
import { useRouter as useNavigate, useParams } from 'next/navigation'
import { modalActions } from '@/store/ducks/modal'
import { Modals } from '@/constants'

export default function LocalHeader () {
  const t = useTranslations('ProjectSetting')

  const { projectSlug } = useParams()

  const {
    affiliates,
    project,
    user: { profile, access },
  } = useSnapshot(globalStore)

  const { isProjectDashboard, isProjectAffiliatesSettings, isAssets } = useRouter()

  useEffect(() => {
    globalActions.project.show({ projectSlug })
    affiliatesActions.getAffiliatedProjects()
  }, [])

  const isOutsider = access?.features?.plan_type === 'outsider'

  const router = useNavigate()

  useEffect(() => {
    if (affiliates.getAffiliatedProjects.data?.length > 0 && project.show.data && projectSlug) {
      const affiliatedProject = affiliates.getAffiliatedProjects.data.find(
        affiliate => affiliate.id === project.show.data.id
      )

      if (!affiliatedProject?.isAffiliationActive && project.show.data?.isImported && (project.show.data.slug === projectSlug)) {
        router.push('/projects/affiliated')
        modalActions.open({ id: Modals.INACTIVE_PROJECT_MODAL })
      }
    }
  }, [project.show, affiliates.getAffiliatedProjects.data])

  if ((project.show.isLoading || affiliates.getAffiliatedProjects.firstLoading) && !isAssets) {
    return (
      <div className='pt-[32px] pb-6'>
        <Skeleton className='w-full min-h-[129px] rounded-2xl' />
    </div>
    )
  }

  return (
    <>
      <Header
        title={project.show.data?.name}
        navigation={!isOutsider && <Link href="/projects">{t('back')}</Link>}
        tabs={
          <Tabs.TabsGroup>
            <Tabs.TabItem active={isProjectDashboard}>
              <Link href={`/projects/${projectSlug}/edit/dashboard`}>
                {t('generalProject')}
              </Link>
            </Tabs.TabItem>
            <Tabs.TabItem
              active={!isProjectDashboard && !isProjectAffiliatesSettings && !isAssets}
            >
              <Link href={`/projects/${projectSlug}/edit`}>
                {t('dataProject')}
              </Link>
            </Tabs.TabItem>
            {(profile?.flags?.affiliatesV2Enabled && !project.show?.data?.isImported) && (
              <Tabs.TabItem active={isProjectAffiliatesSettings}>
                <Link href={`/projects/${projectSlug}/affiliates`}>
                  {t('affiliatesSettings')}
                </Link>
              </Tabs.TabItem>
            )}
            <Tabs.TabItem active={isAssets}>
              <Link href={`/projects/${projectSlug}/assets`}>
                {t('archivesProject')}
              </Link>
            </Tabs.TabItem>
          </Tabs.TabsGroup>
        }
      />
    </>
  )
}
