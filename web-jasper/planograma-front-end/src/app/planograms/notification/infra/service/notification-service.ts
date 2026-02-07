import {
  notificationFromJson,
  type NotificationQueryParams
} from '@/app/planograms/notification/model/models/notification'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

export const NotificationService = {
  tenant: {
    list: async () => {
      try {
        const { data } = await HttpClient.get<{ data: Record<string, any>[] }>(`/notification`)

        const notifications = data.data.map((notification) => notificationFromJson(notification))

        return notifications
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    listWithParams: async (params: NotificationQueryParams) => {
      try {
        const { data } = await HttpClient.get<{
          data: Record<string, any>[]
          meta: Record<string, any>
        }>(`/notifications`, {
          params: {
            per_page: params.perPage,
            page: params.currentPage,
            order_by: params.orderBy,
            order_direction: params.orderDirection,
            tenant_planogram_ids:
              typeof params.planogramsIds === 'number'
                ? [params.planogramsIds]
                : params.planogramsIds,
            tenant_store_ids:
              typeof params.storeIds === 'number' ? [params.storeIds] : params.storeIds,
            ...params
          }
        })
        const meta = metaFromJson(data.meta)
        const notifications = data.data.map((notification) => notificationFromJson(notification))
        return { data: notifications, meta }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    update: async (body: UpdateNotification) => {
      try {
        const { data } = await HttpClient.patch(`/notification/read`, { notifications: body })
        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  },
  webjasper: {
    list: async () => {
      try {
        const { data } = await HttpClientWithoutTenant.get<{ data: Record<string, any>[] }>(
          `/notifications`
        )

        const notifications = data.data.map((notification) => notificationFromJson(notification))

        return notifications
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    update: async (body: UpdateNotification) => {
      try {
        const { data } = await HttpClientWithoutTenant.patch(`/notifications`, {
          notifications: body
        })
        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  }
}

export type UpdateNotification = { id: number }[]
