export function ExecutionFromJson(json: Record<string, any>, id: number): ExecutionPlanogram {
  return {
    id,
    planogramId: json.planogram_id,
    storeId: json.store_id,
    storeName: json.store_name,
    observation: json.observation,
    hasImages: json.has_images,
    images: json.images,
    sendAt: json.send_at,
    name: json.name,
    status: json.status,
    createdAt: json.created_at,
    daysUpload: json.days_upload,
    feedback: json.feedback
  }
}

export interface ExecutionPlanogram {
  id: number
  planogramId: number
  storeId: string
  storeName: string
  observation: string
  hasImages: boolean
  images: string
  sendAt: string
  name: string
  status: string
  createdAt: string
  feedback: string
  daysUpload: string
}

export interface ExecutionQueryParams {
  currentPage?: number
  perPage?: number
  search?: string
  storeIds?: Array<number>
  planogramIds?: Array<number>
  orderBy?: string
  orderDirection?: string
  status?: string[]
  companyId?: number
  paginate?: boolean
}
