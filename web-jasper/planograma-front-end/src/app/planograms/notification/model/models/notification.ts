import type { NumberFilterOption, StringFilterOption } from './filter-options'

export interface Notification {
  id: number
  isRead: boolean
  message: string
  time: string
  title: string
  createdAt: string
  tenantId: number
  tenantStoreId: string
  tenantEntityId: string | null
}

export function notificationFromJson(json: Record<string, any>): Notification {
  return {
    id: json.id,
    isRead: json.is_read,
    message: json.message,
    title: json.title,
    time: json.time,
    createdAt: json.created_at,
    tenantId: json?.tenant_id,
    tenantStoreId: json?.tenant_store_id,
    tenantEntityId: json?.tenant_entity_id
  }
}

export interface NotificationQueryParams {
  currentPage?: number
  perPage?: number
  search?: string
  orderBy?: string
  orderDirection?: string
  storeIds?: Array<number> | number
  planogramsIds?: Array<number> | number
}

export interface NotificationSelectedOptions {
  tenantIds?: Array<number>
  storeIds?: Array<number>
  planogramIds?: Array<number>
  createdAt?: string
  type?: string
}

export interface NotificationFilterOptions {
  tenantIds: Array<NumberFilterOption>
  storeIds: Array<NumberFilterOption>
  planogramIds: Array<NumberFilterOption>
  createdAt: Array<StringFilterOption>
  type: Array<NumberFilterOption>
}
