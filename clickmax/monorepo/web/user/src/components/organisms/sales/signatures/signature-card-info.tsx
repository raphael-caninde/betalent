import { Skeleton } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/utils/format-currency'

type SignatureCardInfoProps = {
  title: string
  currentValue: number
  signaturesNumber: number
  icon: React.ReactNode
  isLoading?: boolean
}

export const SignatureCardInfo = ({
  title,
  currentValue,
  icon,
  signaturesNumber,
  isLoading,
}: SignatureCardInfoProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Subscriptions.CardHeader', { returnObjects: true })

  if (isLoading)
    return <Skeleton className="h-[156px] w-full rounded-[14px] shadow-card backdrop-blur-sm" />

  return (
    <div className="w-full rounded-[14px] bg-[#ffffffcc] shadow-card backdrop-blur-sm">
      <div className="bg-[#00000005] px-6 py-3">
        <h5 className="font-inter font-normal text-[#80838D] text-sm">{title}</h5>
      </div>

      <div className="flex items-center justify-between p-6">
        <div className="flex flex-col gap-2">
          <h4 className="font-plus-jakarta-sans font-semibold text-lg text-slate-12">
            {formatCurrency(currentValue)}
          </h4>
          <p className="font-inter font-normal text-[#80838D] text-sm">
            <strong className="font-bold">{signaturesNumber}</strong> {t.subscriptions}
          </p>
        </div>
        {icon}
      </div>
    </div>
  )
}
