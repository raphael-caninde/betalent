import type { GetAllocatedWhatsAppInstances2xxItem } from '@clickmax/hermes-sdk'
import { Skeleton } from '@clickmax/ui'
import type { ComponentPropsWithoutRef } from 'react'
import { useGetWhatsappAllocationsQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import { getWhatsappInstanceById } from '@/entities/whatsapp-instances/model/whatsapp-instance-helpers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

interface SelectWhatsappProps
  extends Omit<ComponentPropsWithoutRef<typeof Select>, 'onValueChange'> {
  disableNew?: boolean
  value?: string
  onValueChange(value: 'new' | GetAllocatedWhatsAppInstances2xxItem): void
}

export function SelectWhatsapp({ disableNew, onValueChange, ...props }: SelectWhatsappProps) {
  const { data, isLoading } = useGetWhatsappAllocationsQuery()

  const { t } = useLocalTranslation('entities.whatsapp')

  if (isLoading)
    return (
      <div>
        <Skeleton className="mb-4 h-4 w-1/2" />
        <Skeleton className="h-12 w-full rounded-[50px]" />
      </div>
    )

  function handleSelectWhatsapp(value: string) {
    if (value === 'new') return onValueChange(value)

    const instance = getWhatsappInstanceById(value, data)

    if (instance) onValueChange(instance)
  }

  return (
    <div className="flex h-full w-full flex-col items-start gap-4">
      <h2 className="font-semibold text-[#565c61]">{t('label')}</h2>
      <Select {...props} onValueChange={handleSelectWhatsapp} value={props.value}>
        <SelectTrigger className="w-full rounded-xl">
          <SelectValue placeholder={t('placeholder')} />
        </SelectTrigger>
        <SelectContent className="max-max-h-[40vh]">
          {data?.map((instance) => (
            <SelectItem key={instance.id} value={instance.id} className="rounded-xl">
              {instance.phoneNumber}
            </SelectItem>
          ))}
          {!disableNew ? <SelectItem value="new">{t('createNew')}</SelectItem> : null}
        </SelectContent>
      </Select>
    </div>
  )
}
