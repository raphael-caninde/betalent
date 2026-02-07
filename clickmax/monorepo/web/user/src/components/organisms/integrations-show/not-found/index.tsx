import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('ViewsWebhook.NotFound', { returnObjects: true })

  return (
    <div className="mt-20 flex h-full w-full items-center">
      <div className="m-auto flex max-w-[338px] flex-col items-center justify-center">
        <div className="rounded-[4px] bg-[#FAFAFB]">
          <Icons.Webhooks width={48} height={48} className="stroke-heading transition-colors" />
        </div>

        <div className="max-w-[338px] pt-2 pb-6 text-center">
          <h1 className="pb-2 font-bold font-manrope text-[28px] text-heading text-heading leading-[34px]">
            {t.title}
          </h1>
          <p className="font-manrope font-medium text-base text-heading leading-6">{t.subtitle}</p>
        </div>
      </div>
    </div>
  )
}
