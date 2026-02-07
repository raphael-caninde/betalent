export interface Planogram {
  id: number
  store: number
  storeName: string
  name: string
  status: string
  flag: string
  sendAt: string
  createdAt: string
}

export function planogramFromJson(json: Record<string, any>): Planogram {
  return {
    id: json.id,
    store: json.store,
    storeName: json.store_name,
    name: json.name,
    status: json.status,
    sendAt: json.send_at,
    flag: json.flag,
    createdAt: json.created_at
  }
}

export interface PlanogramAdmin {
  id: number
  name: string
  storeName: string
  tenantId: string
  tenantName: string
  status: string
  createdAt: string
  category: string
  active: number
}

export function planogramAdminFromJson(json: Record<string, any>): PlanogramAdmin {
  return {
    id: json.id,
    name: json.name,
    storeName: json.store_name,
    tenantId: json.tenant_id,
    tenantName: json.tenant_name,
    status: json.status,
    createdAt: json.created_at,
    category: json.category,
    active: json.active
  }
}

export interface PlanogramsQueryParams {
  currentPage?: number
  perPage?: number
  initialDate?: any
  finalDate?: any
  search?: string
  storeIds?: Array<number> | number
  planogramsIds?: Array<number> | number
  flag?: number
  status?: Array<string>
  orderBy?: string
  orderDirection?: string
}

export interface PlanogramMountQueryParams {
  planogramId?: number
  ean?: string
  companyId?: number
}

export interface Kanban {
  id: string
  title: string
  active: boolean
  itens: string[]
}
