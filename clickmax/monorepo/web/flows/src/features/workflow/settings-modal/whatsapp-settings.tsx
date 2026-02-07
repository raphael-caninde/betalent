import { Button, Skeleton } from '@clickmax/ui'
import { useModal } from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useGetWhatsappAllocationsQuery } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { openAddWhatsappNewNumberModal } from '../drawers/lib/open-workflow-drawers'

export function WhatsappSettings() {
  const { t } = useLocalTranslation('workflowFeatures.settingsModal.whatsappSettings')
  const { data: allocations, isLoading } = useGetWhatsappAllocationsQuery()
  const [selectedInstancesId, setSelectedInstancesId] = useState('')
  const { remove } = useModal()

  return (
    <div className="mt-12 flex flex-col gap-6 px-12">
      {isLoading && (
        <div>
          <Skeleton className="mb-4 h-4 w-1/2" />
          <Skeleton className="h-12 w-full rounded-[50px]" />
        </div>
      )}
      {allocations && allocations?.length >= 0 && (
        <div>
          <div className="mb-4 block font-medium text-black-base text-sm tracking-tighter">
            {t('label')}
          </div>
          <Select
            value={selectedInstancesId}
            onValueChange={(value) => {
              if (value === 'new') {
                void openAddWhatsappNewNumberModal({
                  initialAllocations: allocations,
                })
              }
              setSelectedInstancesId(value)
              remove()
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecionar número de Whatsapp" />
            </SelectTrigger>
            <SelectContent className="z-[99999]">
              {allocations?.map((instance) => (
                <SelectItem key={instance.id} value={instance.id}>
                  {instance.phoneNumber}
                </SelectItem>
              ))}
              <SelectItem value="new">{t('registerNewNumber')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      <Button
        className="flex min-w-[156px] justify-center"
        variant="outlined"
        onClick={() =>
          void openAddWhatsappNewNumberModal({
            initialAllocations: allocations,
          })
        }
      >
        {t('addNewNumber')}
      </Button>
    </div>
  )
}
