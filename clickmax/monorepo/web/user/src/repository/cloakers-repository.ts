import type {
  Cloaker,
  CloakerFilterResponse,
  CloakerPayload,
  CloakersListRequest,
  CloakersListResponse,
  CloakersShowRequest,
  CloakersTrafficsRequest,
  EditCloaker,
} from '@/services/cloakers/cloakers-contracts'
import { platformHttpClient } from '@/shared/api/http-client'
import { queryParams } from '@/utils/query-params'

export const cloakersRepository = {
  listAll: async ({
    projectSlug,
    page = 1,
    perPage = 10,
    column,
    order,
    status,
  }: CloakersListRequest) => {
    const queryParamsObj = {
      page,
      perPage,
      column,
      order,
      status,
    }

    const { data } = await platformHttpClient.get<CloakersListResponse>(
      `/projects/${projectSlug}/cloakers?${queryParams(queryParamsObj)}`,
    )

    return data
  },

  getCloakerFiltersList: async ({ projectSlug }: { projectSlug: string }) => {
    const response = await platformHttpClient.get<CloakerFilterResponse>(
      `/projects/${projectSlug}/cloakers/filters`,
    )

    return response.data.data
  },

  show: async ({ projectSlug, cloakerRoute }: CloakersShowRequest) => {
    const { data } = await platformHttpClient.get<{ cloaker: Cloaker }>(
      `/projects/${projectSlug}/cloakers/${cloakerRoute}`,
    )

    return data?.cloaker
  },

  edit: async ({
    projectSlug,
    cloakerRoute,
    payload,
  }: {
    projectSlug: string
    cloakerRoute: string
    payload: EditCloaker
  }) => {
    const response = await platformHttpClient.put(
      `/projects/${projectSlug}/cloakers/${cloakerRoute}`,
      payload,
    )

    return response
  },

  delete: async ({ projectSlug, cloakerRoute }: { projectSlug: string; cloakerRoute: string }) => {
    const response = await platformHttpClient.delete(
      `/projects/${projectSlug}/cloakers/${cloakerRoute}`,
    )

    return response
  },

  traffics: async ({
    page = 1,
    perPage = 10,
    projectSlug,
    cloakerRoute,
  }: CloakersTrafficsRequest) => {
    const response = await platformHttpClient.get(
      `/projects/${projectSlug}/cloakers/${cloakerRoute}/traffic?page=${page}&perPage=${perPage}`,
    )

    return response
  },

  create: async (payload: CloakerPayload) => {
    const response = await platformHttpClient.post(
      `/projects/${payload.projectSlug}/cloakers`,
      payload,
    )

    return response
  },
}
