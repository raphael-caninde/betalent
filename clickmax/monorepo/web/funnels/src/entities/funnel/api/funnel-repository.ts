import { platformHttpClient } from '@/shared/api/http-client'
import type { Funnel } from '../model/funnel-contracts.js'

interface GetFunnelParams {
  projectSlug: string
  funnelPath: string
}

export type UpdateFunnelPayload = Funnel & { publishTemplate: boolean }

export const funnelRepository = {
  show: async ({ funnelPath, projectSlug }: GetFunnelParams) => {
    const { data } = await platformHttpClient.get<{ funnel: Funnel }>(
      `/projects/${projectSlug}/funnels/${funnelPath}`,
    )

    return data.funnel
  },

  update: async ({
    funnelPath,
    projectSlug,
    payload,
  }: GetFunnelParams & { payload: UpdateFunnelPayload }) => {
    const { data } = await platformHttpClient.put<{ funnel: Funnel }>(
      `/projects/${projectSlug}/funnels/${funnelPath}`,
      payload,
    )

    return data.funnel
  },
}
