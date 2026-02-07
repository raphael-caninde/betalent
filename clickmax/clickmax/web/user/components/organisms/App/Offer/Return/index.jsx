import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'

import { Icons } from '@/components/atoms'

export default function Return () {
  const router = useRouter()
  const t = useTranslations('Offer.Success')

  return (
    <div className="flex flex-col items-center justify-center gap-11 w-full md:w-2/5 h-full pb-5 bg-white overflow-y-auto md:overflow-y-scroll">
      <Icons.Clickmax width={122} height={28} className="mb-[59px]" />

      <div className="flex flex-col items-center gap-6 max-w-[40ch] w-full">
        <span className="text-center text-heading text-2xl font-semibold leading-tight">
          {t('title')}
        </span>
        <span className="text-center text-heading text-base font-normal leading-tight">
          {t('description')}
        </span>
      </div>

      <Button
        className="flex justify-center py-[14px] min-h-[48px] text-sm w-full md:max-w-[250px]"
        onClick={() => {
          router.push('/login')
        }}
      >
        {t('login')}
      </Button>
    </div>
  )
}
