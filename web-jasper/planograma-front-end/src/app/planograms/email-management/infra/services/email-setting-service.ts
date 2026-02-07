import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import {
  type CreateEmailSettingResponse,
  type CreateEmailSettingTenant,
  emailSettingFromJson,
  type EmailSettingResponse,
  type GetEmailSettingsParams,
  type UpdateEmailSettingTenant
} from '../models/email-settings-models'

export const EmailSettingService = {
  tenant: {
    list: async (params: GetEmailSettingsParams) => {
      const {
        orderBy: order_by,
        orderDirection: order_direction,
        perPage: per_page,
        ...rest
      } = params

      try {
        const { data } = await HttpClient.get<{
          data: EmailSettingResponse[]
          meta: Record<string, any>
        }>(`/schedule-export`, {
          params: {
            order_by,
            order_direction,
            per_page,
            ...rest
          }
        })

        const emailSetting = data.data.map((email) => {
          return emailSettingFromJson(email)
        })

        return { data: emailSetting, meta: metaFromJson(data.meta) }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    create: async (params: CreateEmailSettingTenant) => {
      try {
        const { data } = await HttpClient.post<{
          data: CreateEmailSettingResponse[]
          meta: Record<string, any>
        }>(`/schedule-export`, params)

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    update: async ({ schedule_export_id, ...params }: UpdateEmailSettingTenant) => {
      try {
        const { data } = await HttpClient.post<{
          data: CreateEmailSettingResponse[]
          meta: Record<string, any>
        }>(`/schedule-export${schedule_export_id}`, params)
        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    active: async (scheduleExportId: number) => {
      try {
        const { data } = await HttpClient.patch<{
          data: Record<string, any>[]
          meta: Record<string, any>
        }>(`/schedule-export/${scheduleExportId}/active`)

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    disable: async (scheduleExportId: number) => {
      try {
        const { data } = await HttpClient.patch<{
          data: Record<string, any>[]
          meta: Record<string, any>
        }>(`/schedule-export/${scheduleExportId}/inactive`)

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    delete: async (scheduleExportId: number) => {
      try {
        const { data } = await HttpClient.delete<{
          data: Record<string, any>[]
          meta: Record<string, any>
        }>(`/schedule-export/${scheduleExportId}`)

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  },
  webjasper: {}
}
