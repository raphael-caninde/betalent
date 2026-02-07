'use client'

import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useEffect } from 'react'
import LoggedView from '../LoggedView'
import NotLoggedView from '../NotLoggedView'

export default function Body () {
  const { user } = useSnapshot(globalStore)

  const isLoggedIn = !!user.profile

  useEffect(() => {
    globalActions.user.getProfile()
  }, [])

  if (user.isLoading) {
    return <></>
  }

  return isLoggedIn ? <LoggedView /> : <NotLoggedView />
}
