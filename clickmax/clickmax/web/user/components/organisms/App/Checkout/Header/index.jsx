'use client'

import { Header, Icons } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import Link from 'next/link'

import { globalActions, globalStore } from '@/store'
import { userStore } from '@/store/ducks/user'
import { Avatar } from '@/components/atoms'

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
  const {
    changeAvatar: { data },
  } = useSnapshot(userStore)
  const previewData = data

  return (
    <Link href='/profile'>
      <Avatar
        src={previewData}
        delayMs={600}
        className='w-[42px] h-[42px] min-w-full min-h-full'
      />
    </Link>
  )
}

export default function LocalHeader () {
  const { user } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.checkout.plans()
    document?.getElementById('main-container')?.classList.add('bg-gray-50')

    return () =>
      document?.getElementById('main-container')?.classList.remove('bg-gray-50')
  }, [])

  return (
    <>
      <div className='xxl:max-w-container-offset flex flex-wrap w-full p-6'>
        <Header.Assembled
          loading={user.firstLoading}
          title='Pagamento'
          actions={
            <>
              <MessageQuestionCheckmark />
              <HornTrumped />
              <Profile />
            </>
          }
        />
      </div>
    </>
  )
}
