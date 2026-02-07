import type { GondulaProduct } from '@/core/model/models/planogram-products'

export interface ApprovePlanogram {
  tenantId: number
  storeId: number
  planogramId: number
}

export interface ReviewPlanogram extends ApprovePlanogram {
  analysisObservation: string
  image?: string
}

export function analysisStatusFromJson(json: Record<string, any>): AnalysisStatus {
  return {
    total: json.total,
    percentApproved: json.percent_approved,
    status: {
      approved: json.status.approved,
      inApproval: json.status.in_approval,
      inValidation: json.status.in_validation
    }
  }
}

export interface AnalysisStatus {
  status: {
    inApproval: number
    approved: number
    inValidation: number
  }
  total: number
  percentApproved: number
}

export interface Planogram {
  id: number
  structure: string
  observation: string
  productsPlanogram: GondulaProduct[]
  tenantId: number
  tenantName: string
  storeId: number
  storeName: string
  planogramId: number
  planogramName: string
  planogramCategory: string
  analysisWebjasperUserBy: string
  analysisStatus: string
  supportName: string
  analysisObservation: null | string
}

export function planogramFromJson(json: Record<string, any>): Planogram {
  return {
    id: json.id,
    structure: json.structure,
    observation: json.observation,
    productsPlanogram: json.products_planogram,
    tenantId: json.tenant_id,
    tenantName: json.tenant_name,
    storeId: json.store_id,
    storeName: json.store_name,
    planogramCategory: json.planogram_category,
    analysisWebjasperUserBy: json.analysis_webjasper_user_by,
    analysisStatus: json.analysis_status,
    supportName: json.support_name,
    analysisObservation: json.analysis_observation,
    planogramId: json.planogram_id,
    planogramName: json.planogram_name
  }
}

export interface PlanogramAnalysisSelectedOptions {
  supportId: number
  companyId: number
  storeId: number
  period: Array<Date | null>
}

export interface PlanogramAnalysisParams {
  companyId?: number
  storeId?: number
  supportId?: number
  period?: Array<Date | null>
}
