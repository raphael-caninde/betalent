'use client'

import { Dropdown, Header as HeaderUI, Icons } from '@clickmax/ui'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { Avatar } from '@/components/atoms'
import { userStore } from '@/store/ducks/user'
import { globalActions } from '@/store'

function HornTrumped () {
  return (
    <Link href='/changelog'>
      <Icons.HornTrumped />
    </Link>
  )
}

function MessageQuestionCheckmark () {
  return (
    <Link href='https://clickmax.elevio.help/pt-br' target='_blank'>
      <Icons.MessageQuestionCheckmark />
    </Link>
  )
}

function Profile () {
  const t = useTranslations('Dashboard.Header.Drop')

  const router = useRouter()
  const [previewData, setPreviewData] = useState()

  const {
    access,
    profile,
    changeAvatar: { data },
  } = useSnapshot(userStore)

  useEffect(() => {
    setPreviewData(data || profile?.imageUrl)
  }, [profile])

  return (
    <Dropdown.Root>
      <Dropdown.Trigger>
        <button type='button' className='h-[42px] w-[42px] rounded-[50px]'>
          <Avatar
            src={previewData}
            delayMs={600}
            className='w-[42px] h-[42px] min-w-full min-h-full'
          />
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content sideOffset={8} align={'end'} className='rounded-2xl min-w-[270px] z-30 p-0 gap-0'>
          <Dropdown.Label>
            <div className='w-full flex flex-col gap-3 bg-[#F8F9FA] rounded-t-2xl p-6 pb-4'>
              <p className='text-black-base overflow-ellipsis text-xl font-semibold leading-[120%] -tracking-[0.32px] truncate max-w-[230px]'>
                {profile?.firstName} {profile?.lastName}
              </p>
              <div className='w-full flex gap-2 items-center'>
                <p className='text-xs font-medium leading-[120%] text-gray-500'>
                {t('member')} {new Date(profile?.createdAt).getFullYear()}
                </p>
              </div>
            </div>
          </Dropdown.Label>
          <div className='w-full flex flex-col'>
            <Dropdown.Item className='text-gray-700 font-medium text-sm hover:bg-[#F8F9FA] hover:text-black-base transition-colors duration-300'>
              <Link href='/profile'>
                <p className='py-4 px-6'>{t('info')}</p>
              </Link>
            </Dropdown.Item>
            <Dropdown.Item className='text-gray-700 font-medium text-sm hover:bg-[#F8F9FA] hover:text-black-base transition-colors duration-300'>
              <Link href='/profile/wallet'>
                <p className='py-4 px-6'>{t('wallet')}</p>
              </Link>
            </Dropdown.Item>
            {
              access?.features?.plan_type !== 'outsider' && (
                <>
                  {
                    !access?.features?.ticto_code && (
                      <Dropdown.Item className='text-gray-700 font-medium text-sm hover:bg-[#F8F9FA] hover:text-black-base transition-colors duration-300'>
                        <Link href='/profile/cards'>
                          <p className='py-4 px-6'>{t('cards')}</p>
                        </Link>
                      </Dropdown.Item>

                    )
                  }
                  <Dropdown.Item className='text-gray-700 font-medium text-sm hover:bg-[#F8F9FA] hover:text-black-base transition-colors duration-300'>
                    <Link href='/profile/plans'>
                      <p className='py-4 px-6'>{t('plans')}</p>
                    </Link>
                  </Dropdown.Item>
                  <Dropdown.Item className='text-gray-700 font-medium text-sm hover:bg-[#F8F9FA] hover:text-black-base transition-colors duration-300'>
                    <Link href='/profile/packages'>
                      <p className='py-4 px-6'>{t('packages')}</p>
                    </Link>
                  </Dropdown.Item>
                </>
              )
            }
          </div>
          <Dropdown.Item className='text-gray-700 font-medium text-sm py-4 px-6 hover:bg-[#F8F9FA] hover:text-black-base transition-colors duration-300 rounded-b-2xl cursor-pointer border-t border-gray-200' onClick={async () => {
            const { loggedOut } = await globalActions.login.logout()

            if (loggedOut) {
              globalActions.user.replaceProfile()
              router.push('/login')
            }
          }}>
            <p>{t('exit')}</p>
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>

  )
}

export default function Header ({
  navigation,
  title,
  subtitle,
  description,
  articleId,
  loading,
  buttonChildren,
  tabs,
}) {
  return (
    <HeaderUI.Assembled
      navigation={navigation}
      buttonGroup={buttonChildren}
      loading={loading}
      title={
        <div className='flex gap-2 truncate'>
          <span>{title}</span>
          {/* {articleId && (
            <ElevioTooltip side='right bottom' articleId={articleId} />
          )} */}
        </div>
      }
      subtitle={
        subtitle && (
          <span className='mt-2'>
            {subtitle}
          </span>
        )
      }
      description={description}
      actions={
        <>
          <MessageQuestionCheckmark />
          <HornTrumped />
          <Profile />
        </>
      }
      tabs={tabs}
    />
  )
}
