import type { GetOfferCheckout2xxOneClickBuy } from '@clickmax/payments-sdk'
import { cn } from '@/shared/lib/classnames'
import * as Icons from '@/shared/ui/icons'

type PersonalDataClickBuyProps = {
  oneClickBuy: GetOfferCheckout2xxOneClickBuy
  handleEdit: () => void
  className?: string
}

export const PersonalDataClickBuy = ({
  oneClickBuy,
  handleEdit,
  className = '',
}: PersonalDataClickBuyProps) => {
  return (
    <div className={cn('rounded-2xl p-4 sm:p-6', className)}>
      <div className="flex flex-col gap-4 rounded-lg border border-gray-30 p-[23px]">
        <div className="flex w-full justify-between">
          <p className="text-wrap font-manrope font-semibold text-[#2D2D2D] text-base leading-[130%]">
            {oneClickBuy.name}
          </p>
          <button onClick={handleEdit} type="button">
            <Icons.PenEdit className="text-[#323232]" />
          </button>
        </div>

        <div className="flex w-full flex-wrap justify-between gap-4">
          <p className="w-full font-manrope font-medium text-base text-gray-600 leading-[150%]">
            {oneClickBuy.email}
          </p>
          <p className="w-full font-manrope font-medium text-base text-gray-600 leading-[150%]">
            {`${oneClickBuy.telephone.countryCode} ${oneClickBuy.telephone.areaCode} ${oneClickBuy.telephone.number}`}
          </p>
        </div>

        <p className="font-manrope font-medium text-base text-gray-600 leading-[150%]">
          {oneClickBuy.address.zipCode}
        </p>

        <p className="font-manrope font-medium text-base text-gray-600 leading-[150%]">
          {`${oneClickBuy.address.street}, ${oneClickBuy.address.number} ${oneClickBuy.address.complement ? `, ${oneClickBuy.address.complement}` : ''}`}
        </p>

        <p className="font-manrope font-medium text-base text-gray-600 leading-[150%]">
          {`${oneClickBuy.address.neighborhood}, ${oneClickBuy.address.city} - ${oneClickBuy.address.state}`}
        </p>
      </div>
    </div>
  )
}
