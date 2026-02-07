import { Icons } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import Image from 'next/image'

export function UtmNotFound ({ onOpen }) {
  const t = useTranslations('Leads.Analytics')
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <Image src="/images/utm/utm-illustration.png" alt="Utms" className='w-[148px] h-[116px]' />
      <button
        onClick={() => onOpen()}
        className='border border-[#B7C2D2] text-black-base text-[13px] font-semibold max-w-[206px] h-[41px] rounded-full px-5 flex items-center gap-2'>
        <Icons.HelpCircle className="stroke-primary-900" />
        {t('learnToCreateUtm')}
      </button>
    </div>
  )
}
