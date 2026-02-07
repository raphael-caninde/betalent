import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import {
  type SocialLink,
  type SocialLinkCreate,
  socialLinkFromJson,
  type SocialLinkQueryParams,
  type SocialLinkUpdate
} from '../model/models/social-links'

export const SocialLinkService = {
  getAll: async (params?: SocialLinkQueryParams) => {
    try {
      const { data } = await HttpClient.get<{
        data: SocialLink[]
        meta: Record<string, any>
      }>('/trade/social-link', {
        params: {
          per_page: params?.perPage,
          page: params?.currentPage,
          order_by: params?.orderBy,
          order_direction: params?.orderDirection,
          ...params
        }
      })
      const socialLinks = data.data.map((socialLink) => socialLinkFromJson(socialLink))
      const meta = metaFromJson(data.meta)
      return { data: socialLinks, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },

  create: async (socialLink: SocialLinkCreate) => {
    try {
      const response = await HttpClient.post('/trade/social-link', {
        link: socialLink.link,
        type: socialLink.type
      })
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },

  update: async (id: number, socialLink: SocialLinkUpdate) => {
    try {
      const response = await HttpClient.patch(`/trade/social-link/${id}`, {
        link: socialLink.link,
        type: socialLink.type,
        is_canceled: socialLink.isCanceled
      })
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },

  delete: async (id: number) => {
    try {
      const response = await HttpClient.delete(`/trade/social-link/${id}`)
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },

  cancel: async (id: string) => {
    try {
      const response = await HttpClient.patch(`/trade/social-link/${id}/cancel`)
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },

  activate: async (id: string) => {
    try {
      const response = await HttpClient.patch(`/trade/social-link/${id}/activate`)
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
