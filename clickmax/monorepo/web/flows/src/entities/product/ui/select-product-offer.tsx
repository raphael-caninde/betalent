import type { GetProduct2xxOffersItem } from '@clickmax/products-sdk'
import type { ComponentPropsWithoutRef } from 'react'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

interface SelectProductOfferProps extends ComponentPropsWithoutRef<typeof Select> {
  options: GetProduct2xxOffersItem[]
  placeholder?: string
}

export function SelectProductOffer({ options, placeholder, ...props }: SelectProductOfferProps) {
  const { t } = useLocalTranslation('shared.select')
  return (
    <Select {...props}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder ?? t('defaultLabel')} />
      </SelectTrigger>
      <SelectContent>
        {options?.map((offer) => (
          <SelectItem key={offer.id} value={offer.id}>
            {offer.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
