import type { ComponentPropsWithoutRef } from 'react'
import i18n from '@/shared/lib/i18n'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

const tTransactionTypes = i18n.t('entities.payment.transactionTypes')
const transactionTypes = [
  { value: 'pix', label: tTransactionTypes.pix },
  { value: 'boleto', label: tTransactionTypes.boleto },
  { value: 'credit', label: tTransactionTypes.credit },
]

interface SelectTransactionTypeProps extends ComponentPropsWithoutRef<typeof Select> {
  placeholder?: string
}

export function SelectTransactionType({ placeholder, ...props }: SelectTransactionTypeProps) {
  const { t } = useLocalTranslation('shared.select')
  return (
    <Select {...props}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder ?? t('defaultLabel')} />
      </SelectTrigger>
      <SelectContent>
        {transactionTypes?.map((type) => (
          <SelectItem key={type.value} value={type.value}>
            {type.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
