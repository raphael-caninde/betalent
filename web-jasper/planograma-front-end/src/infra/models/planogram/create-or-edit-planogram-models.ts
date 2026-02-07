import type {
  KanbanBody,
  KanbanResponse,
  OutRangeResponse,
  ProductsPlanogramResponse
} from '@/core/infra/service/planograms-service'
import type { Structure } from '@/core/model/models/gondola-component'
import type { ProductBody } from '@/core/model/models/planogram-products'

export interface SearchProductsParams {
  search?: string
  planogramId?: number
  storeId?: number
  companyId?: number
}

export type SearchProductsResponse = Record<string, any>

export interface CreatedPlanogramBody {
  tenantId?: number
  storeId?: number
  planogramId?: number
}

export interface GetHistoryByIdParams {
  tenantId: number
  storeId: number
  planogramId: number
  historyId: number
}

export interface CreatedPlanogramResponse {
  data: {
    category: string
    fixture_type: string
    kanban: Record<string, { active: boolean; itens: string[] }>
    market_structure: Record<string, string[]>
    name: string
    parameters: Record<string, string | number>
    planogram_id: number
    products_planogram: ProductsPlanogramResponse[]
    added: ProductsPlanogramResponse[]
    low_performance: ProductsPlanogramResponse[]
    removed: ProductsPlanogramResponse[]
    inactive: ProductsPlanogramResponse[]
    outRange: OutRangeResponse
    send_at: string
    status: string
    structure: Structure
    imageWidthSpecific: 0 | 1
    flow_direction: string
  }
}

export interface GeneratePlanogramResponse {
  data: {
    products_planogram: ProductsPlanogramResponse[]
    outRange: OutRangeResponse
    kanban: KanbanResponse
    added: ProductsPlanogramResponse[]
    low_performance: ProductsPlanogramResponse[]
    removed: ProductsPlanogramResponse[]
    inactive: ProductsPlanogramResponse[]
  }
}

export interface ActivatePlanogramParams {
  planogramId: number
  tenantId: number
  storeId: number
  date: Date | null | string
}

export interface DeactivatePlanogramParams {
  planogramId: number
  tenantId: number
  storeId: number
}

export interface GeneratePlanogramBody {
  tenantId: number
  storeId: number
  planogramId: number
  planogramName: string
  iconName: string
  marketStructure: {
    category: string[]
    subcategory: string[]
    segment: string[]
    subsegment: string[]
    productType: string[]
    periodInDays: number
  }
  structure?: Structure
  kanbanBody: Record<string, { active: boolean; itens: string[] }>
  parameters: {
    minFronts: number
    shelfForBoxes: number
    shelfInvasion: number
    strategy: string
  }
  removedProducts?: string[]
}

export interface SavePlanogramBody {
  tenantId: number
  storeId: number
  planogramId: number
  planogramName: string
  flowDirection: string
  iconName: string
  structure: Structure
  kanbanBody: KanbanBody
  update: boolean
  parameters: {
    minFronts: number
    shelfForBoxes: number
    shelfInvasion: number
    strategy: string
    periodInDays: number
  }
  marketStructure?: {
    category: string[]
    subcategory: string[]
    segment: string[]
    subsegment: string[]
    productType: string[]
  }
  products: ProductBody[]
  fixtureType: string
}
