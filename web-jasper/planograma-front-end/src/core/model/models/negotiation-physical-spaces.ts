export interface DuplicateNegotiation {
  observation?: string
  value: number
  tradeId: number
  supplier: {
    group_1: Array<{
      id: string
      name: string
    }>
    group_2?: Array<{
      id: string
      name: string
    }>
    group_3?: Array<{
      id: string
      name: string
    }>
  }
  products?: {
    group_1?: Array<{
      product_client_id: string
      name: string
    }>
    group_2?: Array<{
      product_client_id: string
      name: string
    }>
    group_3?: Array<{
      product_client_id: string
      name: string
    }>
  }
}
