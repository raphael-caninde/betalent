import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Typography from '@/components/atoms/typography'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('Cloakers.List.NotFound', { returnObjects: true })

  return (
    <div className="w-full">
      <div className="m-auto flex max-w-[338px] flex-col items-center justify-center py-32">
        <Icons.List width={42} height={45} className="stroke-heading transition-colors" />

        <div className="max-w-[338px] pt-2 pb-6 text-center">
          <Typography.Title className="pb-2 text-heading">{t.title}</Typography.Title>
          <Typography.Body className="text-heading">{t.subtitle}</Typography.Body>
        </div>
      </div>
    </div>
  )
}
