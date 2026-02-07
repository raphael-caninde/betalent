'use client'

import { useTranslations } from 'next-intl'
import { Tabs } from '@clickmax/ui'

import Link from 'next/link'
import { Header } from '../..'
import { extractInitials } from '@/utils/extractInitials'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { useEffect } from 'react'
import { membersAreaActions } from '@/store/ducks/membersArea'

export default function LocalHeader ({ title }) {
  const t = useTranslations('UsersHistory.Header')
  const { membersAreaId, clientId } = useParams()
  const { membersArea: { membersHistory } } = useSnapshot(globalStore)

  useEffect(() => {
    membersAreaActions.getMembersHistory(membersAreaId, clientId)
  }, [])

  const name = `${membersHistory?.data?.firstName} ${membersHistory?.data?.lastName}`
  return (

    <>
    <Header
      navigation={<Link href={`/members-area/${membersAreaId}/users-list`}>{t('back')}</Link>}
      title={title}
    />
    <div className="flex items-center justify-between w-full pl-5">
      <div className='flex items-center'>
      {
        membersHistory && membersHistory?.data?.logoUrl
          ? (
              <div className='bg-gray-200 w-[64px] h-[64px] rounded-full mr-5'>
                <img
                  src={membersHistory?.data?.logoUrl}
                  alt={membersHistory?.data?.name}
                  className=" w-[64px] h-[64px] rounded-full"
                />
              </div>
            )
          : (
            <div className="flex items-center justify-center min-w-[64px] min-h-[64px] bg-gray-200 rounded-full mr-5">
              <p className="font-semibold text-2xl text-gray-500">{ extractInitials(name || '') }</p>
            </div>
            )
      }
       <div className='flex flex-col'>
          <p className="font-semibold text-2xl text-black-base">{ name || '' }</p>
       </div>
      </div>
      {/* <Button variant='outlined' onClick={() => {}}>{t('clientCrm')}</Button> */}
    </div>
    <div className='tabs-container mt-4'>
     <Tabs.TabsGroup>
        <Tabs.TabItem active>
           <p className='cursor-pointer'>{t('tabs')}</p>
        </Tabs.TabItem>
       </Tabs.TabsGroup>
    </div>
  </>
  )
}
