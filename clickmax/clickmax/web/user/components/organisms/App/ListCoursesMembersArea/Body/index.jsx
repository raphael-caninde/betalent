'use client'

import { EmptyProductList } from '@/components/molecules/EmptyProductList'
import { ProductList } from '@/components/molecules/ProductList'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { useEffect } from 'react'
import { membersAreaActions } from '@/store/ducks/membersArea'
import { useParams } from 'next/navigation'
import { Skeleton } from '@/components/atoms'

export default function Body () {
  const params = useParams()
  const { membersAreaId } = params

  const {
    membersArea: { products }
  } = useSnapshot(globalStore)

  useEffect(() => {
    membersAreaActions.getAllCourses(membersAreaId)
  }, [])

  if (products.isLoading) {
    return (
      <>
        <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
      </>
    )
  }

  return (
    <div className="flex flex-col">
      {products.data.length > 0 ? <ProductList membersAreaId={membersAreaId} /> : <EmptyProductList membersAreaId={membersAreaId} />}
    </div>
  )
}
