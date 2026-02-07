import type { StringFilterOption } from '@/app/planograms/notification/model/models/filter-options'

export interface ControlQueryParams {
  id?: number
  name?: string
  negotiationType?: string
  storeId?: number
  supplier?: number
  period?: Date[]
  classification?: string
  category?: string
  statusControl?: string
  search?: string
  paginate?: boolean
  perPage?: number
  orderBy?: string
  orderDirection?: string
  currentPage?: number
}

export interface ControlResponse {
  floor_plan_name: string
  id: number
  user_id: number
  trade_id: number
  trade: {
    text: string
    classification: string
    category: string
    store: string
    status: string
    floor_plan_name: string
  }
  value: string
  store_ids: string[]
  supplier: string
  products: string
  initial_trading_date: string
  trading_end_date: string
  initial_assembly_date: string
  final_assembly_date: string
  is_image_status: boolean
  observation: string
  approval_status: boolean
  comment: string
  feedback: string
  is_canceled: boolean
  items: string[]
}

export interface Control {
  id: number
  userId: number
  tradeId: number
  trade: {
    text: string
    classification: string
    category: string
    store: string
    status: string
  }
  floor_plan_name: string
  value: string
  storeIds: string[]
  supplier: string[]
  products: string[]
  initialTradingDate: string
  tradingEndDate: string
  initialAssemblyDate: string
  finalAssemblyDate: string
  isImageStatus: boolean
  observation: string
  approvalStatus: boolean
  comment: string
  feedback: string
  isCanceled: boolean
  items: string[]
}

export function controlFromJson(json: ControlResponse): Control {
  return {
    id: json.id,
    userId: json.user_id,
    tradeId: json.trade_id,
    trade: {
      text: json.trade.text,
      classification: json.trade.classification,
      category: json.trade.category,
      store: json.trade.store,
      status: json.trade.status
    },
    floor_plan_name: json.floor_plan_name,
    value: json.value,
    storeIds: json.store_ids,
    supplier: Object.values(json.supplier).flat(),
    products: Object.values(json.products).flat(),
    initialTradingDate: json.initial_trading_date,
    tradingEndDate: json.trading_end_date,
    initialAssemblyDate: json.initial_assembly_date,
    finalAssemblyDate: json.final_assembly_date,
    isImageStatus: json.is_image_status,
    observation: json.observation,
    approvalStatus: json.approval_status,
    comment: json.comment,
    feedback: json.feedback,
    isCanceled: json.is_canceled,
    items: Object.values(json.items).flat()
  }
}

export interface TradeControlFilters {
  negotiationType?: string
  storeId?: number
  supplier?: number
  period?: Date[]
  classification?: string
  category?: string
  statusControl?: string
  initialTradingDate?: string
  tradingEndDate?: string
}

export interface TradeControlFilterOptions {
  negotiationType: Array<StringFilterOption>
  status: Array<StringFilterOption>
}
