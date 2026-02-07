export interface ActivityControlParams {
  period?: Array<Date | null>
  supportId?: number
  tenantId?: number
  storeId?: number
  sort?: string
}
export interface ActivityControlSelectedOptions {
  userId: number
  companyIds: number
  storeIds: number
  period: Array<Date | null>
}

export interface ActivityControlResponse {
  itens: Record<string, any>[]
  totalTimeWebjasper: number
}

export interface ActivityControlItem {
  tenants: {
    tenantId: number
    tenantName: string
    totalTimeTenant: number
  }[]
  supportId: number
  supportName: string
  totalTimeSupport: number
}

export interface ActivityControl {
  itens: ActivityControlItem[]
  totalTimeWebjasper: number
}

export function activityControlItemsFromJson(json: Record<string, any>): ActivityControlItem {
  return {
    tenants: json.tenants.map((tenant: any) => {
      return {
        tenantId: tenant.tenant_id,
        tenantName: tenant.tenant_name,
        totalTimeTenant: tenant.totalTimeTenant
      }
    }),
    supportId: json.support_id,
    supportName: json.support_name,
    totalTimeSupport: json.totalTimeSupport
  }
}
