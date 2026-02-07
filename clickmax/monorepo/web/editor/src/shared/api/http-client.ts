import { createEditorApi } from '@clickmax/editor-sdk'
import type { CreateAxiosDefaults } from 'axios'
import axios from 'axios'
import type { AxiosCacheInstance, CacheOptions, MemoryStorage } from 'axios-cache-interceptor'
import { buildMemoryStorage, setupCache } from 'axios-cache-interceptor'

interface CustomMemoryStorage extends MemoryStorage {
  /**
   * Removes all keys that match the group
   * @example
   * const removedKeys = await removeByGroup("user-repository-list-all");
   * // removedKeys = ["user-repository-list-all-page-1-limit-10", "user-repository-list-all-page-2-limit-10"]
   */
  removeByGroup: (group: string) => Promise<string[]>
  /**
   * Get all keys that match the group
   * @example
   * const listUsersKeys = getKeysByGroup("user-repository-list-all");
   * // listUsersKeys = ["user-repository-list-all-page-1-limit-10", "user-repository-list-all-page-2-limit-10"]
   */
  getKeysByGroup: (group: string) => string[]
}

function buildCustomMemoryStorage() {
  const storage: CustomMemoryStorage = {
    ...buildMemoryStorage(),
    async removeByGroup(group) {
      const keys = this.getKeysByGroup(group)
      const tagsToInvalidate = keys.map((key) => this.remove(key))

      await Promise.all(tagsToInvalidate)

      return keys
    },
    getKeysByGroup(group) {
      const keys = Object.keys(this.data)
      return keys.filter((key) => key.includes(group))
    },
  }

  return storage
}

export type HttpClient = AxiosCacheInstance & { storage: CustomMemoryStorage }

const getAxiosInstance = (
  baseUrl: string,

  axiosConfig: CreateAxiosDefaults<any> = {},
  cacheConfig: CacheOptions = {},
) =>
  setupCache(
    axios.create({
      baseURL: baseUrl,
      withCredentials: true,
      ...axiosConfig,
    }),
    {
      ttl: 1000 * 60,
      storage: buildCustomMemoryStorage(),
      ...cacheConfig,
    },
  ) as HttpClient

export const PlatformHttpClient = getAxiosInstance(import.meta.env.VITE_PLATFORM_API_BASE_URL)

export const EditorHttpClient = getAxiosInstance(import.meta.env.VITE_EDITOR_API_BASE_URL)

export const EditorCacheSdk = createEditorApi(EditorHttpClient)

export const PaymentHttpClient = getAxiosInstance(import.meta.env.VITE_PAYMENTS_API_BASE_URL)

export const FunnelHttpClient = getAxiosInstance(import.meta.env.VITE_FUNNELS_API_BASE_URL)

export const ProductHttpClient = getAxiosInstance(import.meta.env.VITE_PRODUCTS_BASE_URL)

export const temisHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_TEMIS_BASE_URL}`,
  withCredentials: true,
})

export const platformHttpClientV2 = axios.create({
  baseURL: `${import.meta.env.VITE_PLATFORM_API_BASE_URL}`,
  withCredentials: true,
})

export const EditorHttpClientV2 = axios.create({
  baseURL: `${import.meta.env.VITE_EDITOR_API_BASE_URL}`,
  withCredentials: true,
})
