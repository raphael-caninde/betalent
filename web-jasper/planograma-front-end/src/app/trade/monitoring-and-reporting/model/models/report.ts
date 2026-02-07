import type { StringFilterOption } from '@/app/planograms/notification/model/models/filter-options'

export interface Product {
  product_client_id: number
  name: string
}

export interface Supplier {
  id: number
  name: string
}

type SupplierGroups = Record<string, Supplier[]>
type ProductGroups = Record<string, Product[]>

export interface Report {
  id: number
  store: string
  products: Product[]
  category: string
  classification: string
  initialAssemblyDate: string
  finalAssemblyDate: string
  supplier: Supplier[]
  status: string
  image?: string[] | null
}

export interface ReportResponse {
  id: number
  store: any
  products: ProductGroups
  category: string
  classification: string
  initial_assembly_date: string
  final_assembly_date: string
  supplier: SupplierGroups
  status: string
  image?: string[] | null
  image_url?: string[] | null
}

export function reportFromJson(json: ReportResponse): Report {
  return {
    id: json.id,
    store: json?.store?.name ?? json.store,
    products: json?.products ? Object.values(json.products).flat() : [],
    category: json.category,
    classification: json.classification,
    initialAssemblyDate: json.initial_assembly_date,
    finalAssemblyDate: json.final_assembly_date,
    supplier:
      typeof json.supplier === 'object'
        ? Object.values(json.supplier).flat()
        : (Object.values(JSON.parse(json.supplier)).flat() as Supplier[]),
    status: json.status,
    image: json?.image ?? json.image_url
  }
}

export interface ReportQueryParams {
  id?: number | null
  negotiationType?: string
  storeId?: number | null
  products?: string | null
  classification?: string | null
  category?: string | null
  period?: Date[] | null
  supplier?: string | null
  statusReport?: string | null
  image?: string | null
}

export interface ExecutionReportFilters {
  negotiationType?: string
  companyId?: number
  storeId?: number
  category?: string
  supplier?: string
  statusReport?: string
  period?: Date[]
}

export interface ExecutionReportFilterOptions {
  negotiationType: Array<StringFilterOption>
  status: Array<StringFilterOption>
}

export interface EmailPayload {
  email: string[]
  message: string
  retailMediaItemsPublicUrl: string
}
