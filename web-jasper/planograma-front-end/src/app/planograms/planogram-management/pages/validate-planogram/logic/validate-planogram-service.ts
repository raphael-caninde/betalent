import { metaFromJson } from '@/core/model/models/meta'
import useHTTP from '@/infra/services'

import {
  type RejectPlanogram,
  type RevisionPlanogram,
  valdiatePlanogramFromJson,
  type ValidatePlanogramParams
} from './validate-planogram-models'

export function ValidatePlanogramService() {
  const { GET, PATCH } = useHTTP(false)

  return {
    getAll: async (params: ValidatePlanogramParams) => {
      const url = `/planogram/validation`

      const { data } = await GET<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(url, params)

      const validatePlanograms = data.data.map((product) => {
        return valdiatePlanogramFromJson(product)
      })

      const meta = metaFromJson(data.meta)
      return { data: validatePlanograms, meta }
    },
    validate: async (planogramId: number) => {
      const url = `planogram/${planogramId}/validate`

      const { data } = await PATCH<{ success: string }>(url)
      return data.success
    },
    revision: async (params: RevisionPlanogram) => {
      const { planogramId, comment } = params
      const url = `planogram/${planogramId}/revision`
      const { data } = await PATCH<{ success: string }>(url, { comment })
      return data.success
    },
    reject: async (params: RejectPlanogram) => {
      const { planogramId, reason } = params

      const url = `planogram/${planogramId}/reject`

      const { data } = await PATCH<{ success: string }>(url, { reason })

      return data.success
    }
  }
}
