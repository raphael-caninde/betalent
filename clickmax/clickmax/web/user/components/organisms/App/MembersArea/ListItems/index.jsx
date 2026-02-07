'use client'

import { Icons } from '@/components/atoms'
import { Drawers } from '@/constants'

import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { extractInitials } from '@/utils/extractInitials'
import { drawerActions } from '@/store/ducks/drawer'

export default function ListItems ({ items }) {
  const t = useTranslations('CreateMembersArea.listMembersArea')
  const router = useRouter()

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
      {items?.map(item => (
        <div key={item.id} className='bg-white rounded-2xl px-6 py-8 max-w-[304px] min-h-[387px] flex flex-col justify-between'>
          <div className='flex flex-col'>
            {item.logoUrl
              ? (
                  <img src={item.logoUrl} alt={item.name} className='rounded-full w-[60px] h-[60px]' />
                )
              : (
                  <div className="flex items-center justify-center w-[60px] h-[60px] bg-gray-200 rounded-full mr-5">
                    <p className="font-semibold text-3xl text-primary-800">{ extractInitials(item.name) }</p>
                  </div>
                )}
            <p className='font-semibold text-lg text-[#363940] mt-5'>{ item.name || ''}</p>
          </div>

          <div className="flex flex-col gap-1">
            <hr />
            <div className="flex text-sm font-semibold pt-4">
              <p className='text-[#3F11F5] cursor-pointer' onClick={() => {
                membersAreaActions.updateIdMembersArea(item.id)
                membersAreaActions.updateMembersAreaInfo(item)
                router.push(`/members-area/${item.id}/course/list`)
              }}>{t('configMembers')}</p>
            </div>
          </div>
        </div>
      )) }

      <div
       className='rounded-2xl px-6 py-8 max-w-[304px] min-h-[387px] flex justify-center items-center border-2 border-dashed border-gray-500 cursor-pointer'
       onClick={() => drawerActions.open({
         id: Drawers.CREATE_MEMBERS_AREA,
       })}
       >
        <div className="flex flex-col justify-center items-center">
          <div className="rounded-full bg-primary-800 w-[56px] h-[56px] flex justify-center items-center">
            <Icons.Plus
              width={12}
              height={17}
              className='transition-colors stroke-white'
            />
          </div>
          <p className='text-gray-900 font-medium text-[13px] mt-3'>{ t('createNewMembersArea') }</p>
        </div>
      </div>
    </div>
  )
}
