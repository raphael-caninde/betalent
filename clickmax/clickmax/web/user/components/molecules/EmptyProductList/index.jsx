'use client'

import { Button } from '@clickmax/ui'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

export const EmptyProductList = ({ membersAreaId }) => {
  const router = useRouter()
  const t = useTranslations('CreateModules.ListCourses.EmptyProductList')

  return (
    <div className="flex flex-col items-center justify-center gap-7">
      <Image src="/images/members-area/empty-logo.png" width={200} height={155} alt="Empty Logo" />
      <h2 className="text-2xl text-[#494B4F] font-semibold">
        {t('title')}
      </h2>
      <Button
        size="large"
        className="min-w-[288px]"
        onClick={() => {
          router.push(`/members-area/${membersAreaId}/course/detail`)
        }}
      >
        {t('create')}
      </Button>
    </div>
  )
}
