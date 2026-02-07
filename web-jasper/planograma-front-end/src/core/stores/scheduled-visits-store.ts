import { defineStore } from 'pinia'
import { ref } from 'vue'

const RequestedVisits = defineStore('requestedVisits', () => {
  const requestVisitsModal = ref(false)

  const sendBudgetInformations = ref<Map<number, { hourRate?: number; agencyId?: number }>>(
    new Map()
  )

  return { requestVisitsModal, sendBudgetInformations }
})

const ApprovedAndRefusedVisits = defineStore('approvedAndRefusedVisits', () => {
  const termsAndConditionsModal = ref(false)
  const scheduledVisitId = ref<number>()

  return { termsAndConditionsModal, scheduledVisitId }
})

const CheckInAndCheckOut = defineStore('checkInAndCheckOut', () => {
  const checkInModal = ref(false)
  const checkOutModal = ref(false)

  return { checkInModal, checkOutModal }
})

export const useScheduledVisitsStore = {
  RequestedVisits,
  ApprovedAndRefusedVisits,
  CheckInAndCheckOut
}
