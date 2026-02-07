import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'

export default function Card ({ title, value }) {
  const t = useTranslations('Components')

  return (
    <div className="cm-box">
      <p className='cm-box-title mb-6 leading-none'>{title}</p>
      <p className={cn(
        !value && value < 0 && 'text-primary-800 font-semibold leading-none',
        value >= 0 ? 'text-[32px]' : 'text-sm'
      )}
      >
        {(value || value >= 0) ? value : t('Shortly')}
      </p>
    </div>
  )
}
