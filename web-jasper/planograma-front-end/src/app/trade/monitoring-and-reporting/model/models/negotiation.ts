export interface NegotiationsQueryParams {
  perPage?: number
  currentPage?: number
  search?: string
  orderBy?: string
  orderDirection?: string
  initialTradingDate?: string
  tradingEndDate?: string
}

export interface NegotiationsResponse {
  id: number
  user_id: number
  trade_id: number
  trade: {
    text: string
    classification: string
    category: string
  }
  value: string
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
}

export interface Negotiation {
  id: number
  userId: number
  tradeId: number
  trade: {
    text: string
    classification: string
    category: string
  }
  value: string
  supplier: string
  products: string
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
}

export function negotiationFromJson(json: NegotiationsResponse): Negotiation {
  return {
    id: json.id,
    userId: json.user_id,
    tradeId: json.trade_id,
    trade: {
      text: json.trade.text,
      classification: json.trade.classification,
      category: json.trade.category
    },
    value: json.value,
    supplier: json.supplier,
    products: json.products,
    initialTradingDate: json.initial_trading_date,
    tradingEndDate: json.trading_end_date,
    initialAssemblyDate: json.initial_assembly_date,
    finalAssemblyDate: json.final_assembly_date,
    isImageStatus: json.is_image_status,
    observation: json.observation,
    approvalStatus: json.approval_status,
    comment: json.comment,
    feedback: json.feedback,
    isCanceled: json.is_canceled
  }
}

export interface NegotiationUpdate {
  id: number
  status: 'validated' | 'rejected'
  validation_comment?: string
}
