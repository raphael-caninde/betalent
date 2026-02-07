'use client'

import { CreateMembersAreaDrawer, ListItems, NotFound } from '..'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { useEffect } from 'react'
import { Skeleton } from '@/components/atoms'
import { membersAreaActions } from '@/store/ducks/membersArea'

export default function Body () {
  const {
    membersArea: { show }
  } = useSnapshot(globalStore)

  useEffect(() => {
    membersAreaActions.show()
  }, [])

  const items = Array.isArray(show?.data) && show?.data?.length > 0 ? show?.data : []

  if (show?.isLoading) {
    return (
      <>
        <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
      </>
    )
  }

  return (
    <>
      {
        items.length > 0
          ? <ListItems items={items} />
          : <NotFound />
      }
      <CreateMembersAreaDrawer />
    </>
  )
}
