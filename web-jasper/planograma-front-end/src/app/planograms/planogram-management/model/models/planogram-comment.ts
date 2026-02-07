export interface PlanogramComment {
  id: number
  storeName: string
  planogramId: number
  planogramName: string
  name: string
  phoneNumber: string
  email: string
  comment: string
  createdAt: string
}

export function planogramCommentFromJson(json: Record<string, any>): PlanogramComment {
  return {
    id: json.id,
    storeName: json.store_name,
    name: json.name,
    createdAt: json.created_at,
    comment: json.comment,
    email: json.email,
    phoneNumber: json.phone_number,
    planogramId: json.planogram_id,
    planogramName: json.planogram_name
  }
}

export interface PlanogramCommentQueryParams {
  currentPage?: number
  perPage?: number
  search?: string
  storeIds?: Array<number>
  planogramIds?: Array<number>
  orderBy?: string
  orderDirection?: string
  companyId?: number
  paginate?: boolean
}

export interface CommentsFilterOptions {
  storeIds: Array<{
    label: string
    value: number
  }>
  planogramsIds: Array<{
    label: string
    value: number
  }>
}

export interface CommentsSelectedOptions {
  planogramIds?: Array<number>
  storeIds?: Array<number>
  companyId?: number
}
