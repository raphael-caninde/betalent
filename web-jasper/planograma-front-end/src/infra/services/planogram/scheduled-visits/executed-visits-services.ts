import { metaFromJson } from '@/core/model/models/meta'
import useHTTP from '@/infra/services'

import {
  executedVisitFromJson,
  type ExecutedVisitResponse,
  type ExecutedVisitsParams
} from '../../../models/planogram/scheduled-visits/executed-visits-models'

export function ExecutedVisitsService(isWebjasper: boolean) {
  const { GET } = useHTTP(isWebjasper)

  return {
    getAllExecutedVisits: async (params: ExecutedVisitsParams) => {
      const url = `/scheduled-visit/completed`

      const { data } = await GET<{
        data: ExecutedVisitResponse[]
        meta: Record<string, string | number>
      }>(url, params)

      const executedVisits = data.data.map((executedVisit) => {
        return executedVisitFromJson(executedVisit)
      })

      return { data: executedVisits, meta: metaFromJson(data.meta) }
    }
  }
}
