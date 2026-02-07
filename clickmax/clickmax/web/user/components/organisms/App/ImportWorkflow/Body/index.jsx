'use client'

import { Spinner } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'

import { globalActions, globalStore } from '@/store'
import NotLoggedView from '../NotLoggedView'
import LoggedView from '../LoggedView'

export default function Body () {
  const { user } = useSnapshot(globalStore)

  const isLoggedIn = !!user.profile

  useEffect(() => {
    globalActions.user.getProfile()
  }, [])

  if (user.isLoading) {
    return (
      <div className='fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-100'>
        <Spinner />
      </div>
    )
  }

  return isLoggedIn ? <LoggedView /> : <NotLoggedView />
}
