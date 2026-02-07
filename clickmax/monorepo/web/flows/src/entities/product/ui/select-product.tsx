import type { ComponentPropsWithoutRef } from 'react'
import { useGetProductsQuery } from '@/entities/product/model/use-get-products-query'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

interface SelectProductProps extends ComponentPropsWithoutRef<typeof Select> {
  projectId: string | null | undefined
  placeholder?: string
}

export function SelectProduct({ projectId, placeholder, ...props }: SelectProductProps) {
  const { data } = useGetProductsQuery(projectId)
  const { t } = useLocalTranslation('shared.select')

  return (
    <Select {...props}>
      <SelectTrigger className="w-full rounded-xl">
        <SelectValue placeholder={placeholder ?? t('defaultLabel')} />
      </SelectTrigger>
      <SelectContent className="max-h-[40vh]">
        {data?.map((product) => (
          <SelectItem key={product.id} value={product.id}>
            {product.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
