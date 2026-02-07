export function QrCodeFromJson(json: Record<string, any>): QrCode {
  return {
    id: json.id,
    store: json.store,
    storeName: json.store_name,
    name: json.name,
    createdAt: json.created_at,
    qrCode: json.qr_code
  }
}
export interface QrCode {
  id: number
  store: string
  storeName: string
  name: string
  createdAt: string
  qrCode: string
}

export interface QrCodeQueryParams {
  currentPage?: number
  perPage?: number
  search?: string
  storeIds?: Array<number>
  planogramIds?: Array<number>
  orderBy?: string
  orderDirection?: string
  companyId?: number
}

export interface QrCodeFilterOptions {
  storeIds: Array<{
    label: string
    value: number
  }>
  planogramsIds: Array<{
    label: string
    value: number
  }>
}

export interface QrCodeSelectedOptions {
  planogramIds?: Array<number>
  storeIds?: Array<number>
  companyId?: number
}
