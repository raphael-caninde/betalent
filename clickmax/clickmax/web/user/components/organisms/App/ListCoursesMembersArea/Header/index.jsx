'use client'

import { useTranslations } from 'next-intl'

import Header from '../../Header'
import { Tabs } from '@clickmax/ui'
import { useRouter } from '@/hooks'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { extractInitials } from '@/utils/extractInitials'
import { useEffect } from 'react'
import { membersAreaActions } from '@/store/ducks/membersArea'

export default function LocalHeader () {
  const params = useParams()
  const { membersAreaId } = params

  const t = useTranslations('CreateModules.DetailMembersArea.Tabs')

  const { isCourseListMembersArea, isUserListMembersArea, isThemeMembersArea, isConfigurationMembersArea } = useRouter()

  useEffect(() => {
    membersAreaActions.getMembersAreaById(membersAreaId)
  }, [])

  const {
    membersArea: { info: { data: membersAreaData } }
  } = useSnapshot(globalStore)

  return (
    <>
      <Header
        navigation={<Link href='/members-area'>{t('back')}</Link>}
      />
      <div className="flex items-center w-full">
        {
          membersAreaData && membersAreaData.logoUrl
            ? (
                <div className='bg-gray-200 w-[79px] h-[79px] rounded-full mr-5'>
                  <img
                    src={membersAreaData.logoUrl}
                    alt={membersAreaData.name}
                    className=" w-[79px] h-[79px] rounded-full"
                  />
                </div>
              )
            : (
              <div className="flex items-center justify-center min-w-[79px] min-h-[79px] bg-gray-200 rounded-full mr-5">
                <p className="font-semibold text-3xl text-primary-800">{ extractInitials(membersAreaData ? membersAreaData.name : '') }</p>
              </div>

              )
        }
        <p className="font-semibold text-3xl text-primary-800">{ membersAreaData ? membersAreaData.name : '' }</p>
      </div>
      <div className={'tabs-container'}>
        <Tabs.TabsGroup>
          <Tabs.TabItem active={isCourseListMembersArea}>
            <Link href={`/members-area/${membersAreaId}/course/list`}>{t('first')}</Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isUserListMembersArea}>
            <Link href={`/members-area/${membersAreaId}/users-list`}>{t('second')}</Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isConfigurationMembersArea}>
            <Link href={`/members-area/${membersAreaId}/course/configuration`}>{t('third')}</Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isThemeMembersArea}>
            <Link href={`/members-area/${membersAreaId}/course/theme`}>{t('forth')}</Link>
          </Tabs.TabItem>
        </Tabs.TabsGroup>
      </div>
    </>
  )
}
