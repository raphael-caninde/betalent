'use client'

import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const {
    user,
    project
  } = useSnapshot(globalStore)

  return (
        <Header
          loading={user.firstLoading}
          title={project.show.data?.project?.name}
        />
  )
}
