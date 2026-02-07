import type { GetOfferCheckout2xxOneClickBuy } from '@clickmax/payments-sdk'
import { cn } from '@/shared/lib/classnames'
import { useConfigs } from '@/shared/model/use-configs'
import * as Icons from '@/shared/ui/icons'

type PersonalDataClickBuyProps = {
  oneClickBuy: GetOfferCheckout2xxOneClickBuy
  requiredAddress?: boolean
  handleEdit: () => void
  className?: string
}

export const PersonalDataClickBuyCustom = ({
  oneClickBuy,
  requiredAddress,
  handleEdit,
  className = '',
}: PersonalDataClickBuyProps) => {
  const { configs } = useConfigs()

  return (
    <div className={cn('rounded-2xl p-4 sm:p-6', className)}>
      <div
        className="flex flex-col gap-4 rounded-lg border border-gray-30 p-[23px]"
        style={{
          borderColor: configs.general.inputs.border.borderColor,
        }}
      >
        <div className="flex w-full justify-between">
          <p
            className="text-wrap font-manrope font-semibold text-[#2D2D2D] text-base leading-[130%]"
            style={{
              color: configs.general.typography.color,
              fontFamily: configs.general.typography.fontFamily,
              fontWeight: configs.general.typography.fontWeight,
              letterSpacing: configs.general.typography.letterSpacing,
              fontSize: configs.general.typography.fontSize,
            }}
          >
            {oneClickBuy.name}
          </p>
          <button onClick={handleEdit} type="button">
            <Icons.PenEdit
              className="text-[#323232]"
              style={{
                color: configs.general.typography.color,
              }}
            />
          </button>
        </div>

        <div className="flex w-full flex-wrap justify-between gap-4">
          <p
            className="w-full font-manrope font-medium text-base text-gray-600 leading-[150%]"
            style={{
              color: configs.general.typography.color,
              fontFamily: configs.general.typography.fontFamily,
              fontWeight: configs.general.typography.fontWeight,
              letterSpacing: configs.general.typography.letterSpacing,
              fontSize: configs.general.typography.fontSize,
            }}
          >
            {oneClickBuy.email}
          </p>
          <p
            className="w-full font-manrope font-medium text-base text-gray-600 leading-[150%]"
            style={{
              color: configs.general.typography.color,
              fontFamily: configs.general.typography.fontFamily,
              fontWeight: configs.general.typography.fontWeight,
              letterSpacing: configs.general.typography.letterSpacing,
              fontSize: configs.general.typography.fontSize,
            }}
          >
            {`${oneClickBuy.telephone.countryCode} ${oneClickBuy.telephone.areaCode} ${oneClickBuy.telephone.number}`}
          </p>
        </div>

        {requiredAddress && oneClickBuy.address.zipCode && (
          <p
            className="font-manrope font-medium text-base text-gray-600 leading-[150%]"
            style={{
              color: configs.general.typography.color,
              fontFamily: configs.general.typography.fontFamily,
              fontWeight: configs.general.typography.fontWeight,
              letterSpacing: configs.general.typography.letterSpacing,
              fontSize: configs.general.typography.fontSize,
            }}
          >
            {oneClickBuy.address.zipCode}
          </p>
        )}

        {requiredAddress && oneClickBuy.address.zipCode && (
          <p
            className="font-manrope font-medium text-base text-gray-600 leading-[150%]"
            style={{
              color: configs.general.typography.color,
              fontFamily: configs.general.typography.fontFamily,
              fontWeight: configs.general.typography.fontWeight,
              letterSpacing: configs.general.typography.letterSpacing,
              fontSize: configs.general.typography.fontSize,
            }}
          >
            {`${oneClickBuy.address.street}, ${oneClickBuy.address.number} ${oneClickBuy.address.complement ? `, ${oneClickBuy.address.complement}` : ''}`}
          </p>
        )}

        {requiredAddress && oneClickBuy.address.zipCode && (
          <p
            className="font-manrope font-medium text-base text-gray-600 leading-[150%]"
            style={{
              color: configs.general.typography.color,
              fontFamily: configs.general.typography.fontFamily,
              fontWeight: configs.general.typography.fontWeight,
              letterSpacing: configs.general.typography.letterSpacing,
              fontSize: configs.general.typography.fontSize,
            }}
          >
            {`${oneClickBuy.address.neighborhood}, ${oneClickBuy.address.city} - ${oneClickBuy.address.state}`}
          </p>
        )}
      </div>
    </div>
  )
}
