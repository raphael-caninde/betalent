import type { AxiosRequestConfig } from 'axios'

import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import { formatParams, type Params } from '@/core/model/hooks/use-format-query-params'

export default function useHTTP(isWebjasper: boolean) {
  const HTTP = isWebjasper ? HttpClientWithoutTenant : HttpClient

  async function GET<T>(url: string, params: Params) {
    try {
      const data = await HTTP.get<T>(url, {
        params: formatParams(params)
      })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }

  async function PATCH<T>(url: string, body?: any) {
    try {
      const data = await HTTP.patch<T>(url, body)

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }

  async function PUT<T>(url: string, body?: any) {
    try {
      const data = await HTTP.put<T>(url, body)

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }

  async function POST<T>(url: string, body?: any, settings?: AxiosRequestConfig) {
    try {
      const data = await HTTP.post<T>(url, body, settings)

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }

  async function DELETE(url: string) {
    try {
      await HTTP.delete(url)
      return 'Success'
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }

  return { GET, PATCH, POST, DELETE, PUT }
}
