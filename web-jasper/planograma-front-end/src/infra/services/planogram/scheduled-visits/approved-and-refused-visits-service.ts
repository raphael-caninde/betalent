import { metaFromJson } from '@/core/model/models/meta'
import useHTTP from '@/infra/services'

import {
  type AcceptBudgetBody,
  approvedAndRefusedVisitsFromJson,
  type ApprovedAndRefusedVisitsParams,
  type ApprovedAndRefusedVisitsResponse
} from '../../../models/planogram/scheduled-visits/approved-and-refused-visits-models'

export function ApprovedAndRefusedVisitsService(isWebjasper: boolean) {
  const { GET, PUT } = useHTTP(isWebjasper)
  return {
    getAllApprovedAndRefusedVisits: async (params: ApprovedAndRefusedVisitsParams) => {
      const url = `/scheduled-visit/accepted-or-rejected`

      const { data } = await GET<{
        data: ApprovedAndRefusedVisitsResponse[]
        meta: Record<string, string | number>
      }>(url, params)

      const approvedAndRefusedVisits = data.data.map((approvedAndRefusedVisit) => {
        return approvedAndRefusedVisitsFromJson(approvedAndRefusedVisit)
      })

      const meta = metaFromJson(data.meta)

      return { data: approvedAndRefusedVisits, meta }
    },
    acceptOrRejectBudget: async (body: AcceptBudgetBody) => {
      const { agreedToTerms, scheduledVisitId } = body

      const url = `/scheduled-visit/${scheduledVisitId}/accept-or-reject`

      const { data } = await PUT<{ success: string }>(url, {
        agreed_to_terms: agreedToTerms
      })

      return data
    },
    generateLink: async (scheduledVisitId: number) => {
      const url = `/scheduled-visit/${scheduledVisitId}/generate-link`

      const { data } = await PUT<{ success: string }>(url, {})

      return data
    }
  }
}
