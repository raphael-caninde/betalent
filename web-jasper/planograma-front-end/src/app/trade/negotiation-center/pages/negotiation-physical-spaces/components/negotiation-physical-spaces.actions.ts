import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import type { FloorPlanByStore } from '@/app/trade-marketing/pages/dashboard/components/functions/trade-service'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

export function NegotiationPhysicalSpacesActions(userId?: number) {
  const { createPlanModal } = storeToRefs(useNegotiationPhysicalSpacesModals())

  const router = useRouter()

  function openPlan(data: FloorPlanByStore) {
    if (data.floor.length === 0) {
      router.push({
        query: {
          storeId: data.store_id,
          store: data.store,
          isCreation: 1
        }
      })
      createPlanModal.value = true
      return
    }
    router.push({
      path: 'negociacao-de-espacos-fisicos/criar-planta',
      query: {
        floor: data.floor[0].floor,
        floorId: data.floor[0].id,
        store: data.store,
        userId,
        storeId: data.store_id
      }
    })
  }

  return { openPlan }
}
