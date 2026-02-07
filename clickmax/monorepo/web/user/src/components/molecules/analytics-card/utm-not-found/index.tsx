import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'

interface UtmNotFoundProps {
  onOpen: () => void
}

export function UtmNotFound({ onOpen }: UtmNotFoundProps) {
  const { t: translations } = useTranslation()
  const t = translations('Leads.Analytics', {
    returnObjects: true,
  })

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <img src="/images/utm/utm-illustration.png" alt="Utms" className="h-[116px] w-[148px]" />
      <button
        type="button"
        onClick={() => onOpen()}
        className="flex h-[41px] max-w-[206px] items-center gap-2 rounded-full border border-[#B7C2D2] px-5 font-semibold text-[13px] text-black-base"
      >
        <Icons.HelpCircle className="stroke-primary-900" />
        {t.learnToCreateUtm}
      </button>
    </div>
  )
}
