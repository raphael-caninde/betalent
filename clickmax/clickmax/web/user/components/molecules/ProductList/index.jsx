'use client'

import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { Button } from '@clickmax/ui'

import { ProductCard } from '../ProductCard'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'

export const ProductList = ({ membersAreaId }) => {
  const t = useTranslations('CreateModules.ListCourses')
  const router = useRouter()

  const {
    membersArea: {
      products: {
        data: productList,
      }
    }
  } = useSnapshot(globalStore)

  return (
    <>
      <div className="flex justify-between items-center mb-7">
        <p className="font-semibold text-xl">{t('yourProducts')}</p>
        <Button
          size="large"
          className="min-w-[288px]"
          onClick={() => router.push(`/members-area/${membersAreaId}/course/detail`)}
        >
          {t('createProduct')}
        </Button>
      </div>
      <div className="flex flex-col gap-8">
        {productList?.length > 0 && productList.map((product, index) => {
          return <ProductCard key={product.id + index} {...product} idProduct={product.id} />
        })}
      </div>
    </>
  )
}
