'use client'

import { useTranslations } from 'next-intl'

import Header from '../../Header'
import { Tabs } from '@clickmax/ui'
import { useRouter } from '@/hooks'
import Link from 'next/link'
import { useEffect } from 'react'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { extractInitials } from '@/utils/extractInitials'

export default function LocalHeader () {
  const { courseId, membersAreaId } = useParams()
  const t = useTranslations('CreateModules.Tabs')

  useEffect(() => {
    membersAreaActions.getCourse(courseId)
  }, [])

  const {
    membersArea: { product: { data: courseData } }
  } = useSnapshot(globalStore)

  const { isCreateModule, isDetailCourse } = useRouter()

  return (
    <>
      <Header
        navigation={<Link href={`members-area/${membersAreaId}/course/list`}>{t('back')}</Link>}
      />
      <div className="flex items-center w-full">
        <div className="flex items-center justify-center min-w-[79px] min-h-[79px] bg-gray-200 rounded-full mr-5">
          <p className="font-semibold text-3xl text-primary-800">{ extractInitials(courseData ? courseData.name : '') }</p>
        </div>
        <p className="font-semibold text-3xl text-primary-800">{ courseData ? courseData.name : '' }</p>
      </div>
      <div className={'tabs-container'}>
        <Tabs.TabsGroup>
          <Tabs.TabItem active={isDetailCourse}>
            <Link href={`/members-area/${membersAreaId}/course/detail${courseId && courseId !== 'undefined' ? '/' + courseId : ''}`}>{t('first')}</Link>
          </Tabs.TabItem>
          {courseId && (
            <Tabs.TabItem active={isCreateModule}>
              <Link href={`/members-area/${membersAreaId}/course/${courseId}/modules/create`}>
                {t('second')}
              </Link>
            </Tabs.TabItem>
          )}
        </Tabs.TabsGroup>
      </div>
    </>
  )
}
