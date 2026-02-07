import { Input } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { extractInitials } from '@/utils/extractInitials'
import { formatCurrency } from '@/utils/format-currency'

interface ProjectCardProps {
  productName: string
  productValue?: number
  comissionValue?: number
  onCommissionChange?: (newValue: number) => void
}

export default function ProductCard({
  productName,
  productValue = 0,
  comissionValue,
  onCommissionChange,
}: ProjectCardProps) {
  const { t: translations } = useTranslation()
  const t = translations('AffiliatesSettings.Body', { returnObjects: true })

  const [discountPercentageCommission, setDiscountPercentageCommission] = useState(
    comissionValue || 0,
  )

  useEffect(() => {
    setDiscountPercentageCommission(comissionValue || 0)
  }, [comissionValue])

  const handleCommissionChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = Number(event.target.value.replace('%', ''))
    setDiscountPercentageCommission(newValue)
    onCommissionChange?.(newValue)
  }

  return (
    <div className="container mx-auto flex flex-col gap-10 pt-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-[25px]">
            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[#EFF1F2]">
              <p className="font-bold text-[#60646C] text-xl uppercase leading-none">
                {extractInitials(productName)}
              </p>
            </div>
            <p className="font-semibold text-black-base text-lg leading-none">{productName}</p>
          </div>
        </div>

        <div className="ml-4">
          <Input.Pattern
            value={discountPercentageCommission}
            format="###%"
            placeholder="0%"
            onChange={handleCommissionChange}
            className="max-w-[109px]"
          />
        </div>
      </div>

      <div className="flex w-full items-center gap-10">
        <div className="flex w-full items-center gap-6 rounded-lg bg-[#F8F9FA] p-6 py-[19px]">
          <div className="flex w-full items-center justify-between">
            <p className="font-semibold text-gray-900 text-sm">{t.productValue}</p>
            <p className="font-semibold text-gray-900 text-sm">
              {formatCurrency(productValue / 100)}
            </p>
          </div>
          <div className="h-5 border-gray-200 border-r-2" />
          <div className="flex w-full items-center justify-between">
            <p className="font-semibold text-gray-900 text-sm">{t.amountToReceive}</p>
            <p className="font-semibold text-base text-green-900">
              {formatCurrency(
                discountPercentageCommission && discountPercentageCommission !== 0
                  ? (productValue / 100) * (discountPercentageCommission / 100)
                  : 0,
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
