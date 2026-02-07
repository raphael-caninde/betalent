import type { ShowAnalyticsResponse } from '@/services/analytics/analytics-contract'
import { platformHttpClient } from '@/shared/api/http-client'

export const analyticsRepository = {
  show: async ({ pages, projectSlug = undefined }: { pages: string; projectSlug?: string }) => {
    const queryString = projectSlug !== undefined ? `?projectSlug=${projectSlug}` : ''

    const response = await platformHttpClient.get<ShowAnalyticsResponse>(
      `/analytics/pages/${pages}${queryString}`,
    )

    return response.data.data
  },
}
