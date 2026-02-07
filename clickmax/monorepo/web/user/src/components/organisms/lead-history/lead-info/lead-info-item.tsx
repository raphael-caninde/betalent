import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'

type LeadInfoItemProps = {
  icon: JSX.Element
  label: string
  value?: string
}

export const LeadInfoItem = ({ icon, label, value }: LeadInfoItemProps) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Body', { returnObjects: true })

  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0000000a p-2 text-neutral-500">
        {icon}
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-inter font-normal text-[#989EA4] text-xs">{label}</label>
        <p
          className={cn('break-all font-bold font-inter text-neutral-900 text-sm leading-[150%]', {
            'text-[#989EA4]': !value,
          })}
        >
          {value ? value : t.empty}
        </p>
      </div>
    </div>
  )
}
