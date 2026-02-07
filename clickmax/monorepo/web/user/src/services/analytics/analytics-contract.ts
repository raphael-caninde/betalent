export type ShowAnalyticsResponse = {
  data: {
    absolutes: {
      sales: number
      revenue: number
      salesPercent: number
      revenuePercent: number
      pages?: number
      uniqueViews?: number
      uniqueViewsLastMonth?: number
      totalViews?: number
      totalViewsLastMonth?: number
      cloakersBlocked?: number
      cloakersAllowed?: number
      cloakers?: number
    }
  }
}
