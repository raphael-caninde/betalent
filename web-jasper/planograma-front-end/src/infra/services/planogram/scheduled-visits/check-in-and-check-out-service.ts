import useHTTP from '@/infra/services'

import {
  checkInAndCheckoutOutFromJson,
  type CheckInAndCheckOutResponse,
  type CheckInBody,
  type CheckOutBody
} from '../../../models/planogram/scheduled-visits/check-in-and-check-out-models'

export function CheckInAndCheckOutService() {
  const { GET, POST } = useHTTP(true)

  return {
    getScheduledVisit: async (hash: string) => {
      const url = `/public/scheduled-visit`

      const { data } = await GET<{ data: CheckInAndCheckOutResponse }>(url, { hash })
      return { data: checkInAndCheckoutOutFromJson(data.data) }
    },
    checkIn: async ({ image, scheduledVisitId }: CheckInBody) => {
      const formData = new FormData()
      formData.append('image', image)
      formData.append('check_out_observation', '')

      const url = `/public/scheduled-visit/${scheduledVisitId}/check-in`

      const { data } = await POST(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      return data
    },
    checkOut: async ({ image, scheduledVisitId, checkOutObservation }: CheckOutBody) => {
      const formData = new FormData()
      formData.append('image', image)
      formData.append('check_out_observation', checkOutObservation)

      const url = `/public/scheduled-visit/${scheduledVisitId}/check-out`

      const { data } = await POST(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      return data
    }
  }
}
