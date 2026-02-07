import { platformHttpClient } from '@/shared/api/http-client'

export interface GetFunnelAnalitycsInput {
  domain: string
  funnelId: string
  path: string
  period: string
  projectId: string
}

export interface GetFunnelAnalitycsOutput {
  averageTicket: number
  averageTicketPercent: number
  leads: number
  leadsPercent: number
  revenue: number
  revenuePercent: number
  sales: number
  salesPercent: number
  uniqueViews: number
  uniqueViewsPercent: number
  nodes: Array<{
    id: string
    uniqueViews: number
    sales?: number
    leads?: number
  }>
  edges: Array<{
    source: string
    target: string
    traffic: number
    trafficPercent: number
  }>
}

export const analyticsRepository = {
  async getFunnel(input: GetFunnelAnalitycsInput) {
    const response = await platformHttpClient.post<GetFunnelAnalitycsOutput>(
      '/analytics/funnels',
      input,
    )
    return response.data
  },
}
