export function useFormatQueries(queries: Record<any, any>) {
  const companyIds =
    typeof queries?.companyIds === 'string'
      ? [Number(queries?.companyIds)]
      : queries?.companyIds?.map(Number) || undefined

  const storeIds =
    typeof queries?.storeIds === 'string'
      ? [Number(queries?.storeIds)]
      : queries?.storeIds?.map(Number) || undefined

  const userId = queries?.userId ? Number(queries?.userId) : undefined

  const userIdString = queries?.userIdString ? queries.userIdString : undefined

  const storeId = queries?.storeId ? Number(queries?.storeId) : undefined

  const companyId = queries?.companyId ? Number(queries?.companyId) : undefined

  const supplierId = queries?.supplierId ? Number(queries?.supplierId) : undefined

  const ean = queries?.ean || undefined

  const planogramIds =
    typeof queries?.planogramIds === 'string'
      ? [Number(queries?.planogramIds)]
      : queries?.planogramIds?.map(Number) || undefined

  const planogramId = queries?.planogramId ? Number(queries?.planogramId) : undefined

  const flag = Number(queries?.flag) || undefined
  const status =
    typeof queries?.status === 'string' ? [queries?.status] : queries?.status || undefined

  const icon = queries?.icon || undefined

  const viewMode = queries?.viewMode

  const type = queries?.type || undefined

  const negotiationType = queries?.negotiationType || undefined

  const statusReport = queries?.statusReport || undefined
  const statusControl = queries?.statusControl || undefined

  const supplier = queries?.supplier || undefined

  const period = queries?.period || undefined

  const classification = Number(queries?.classification) || undefined

  const category = queries?.category || undefined

  const categories =
    typeof queries?.categories === 'string'
      ? [queries?.categories]
      : queries?.categories || undefined

  const searchDescription = queries?.searchDescription || undefined

  const searchEan = queries?.searchEan || undefined

  const subCategories =
    typeof queries?.subCategories === 'string'
      ? [queries?.subCategories]
      : queries?.subCategories || undefined

  const segments =
    typeof queries?.segments === 'string' ? [queries?.segments] : queries?.segments || undefined

  const subSegments =
    typeof queries?.subSegments === 'string'
      ? [queries?.subSegments]
      : queries?.subSegments || undefined

  const productType =
    typeof queries?.productType === 'string'
      ? [queries?.productType]
      : queries?.productType || undefined

  const tab = queries?.tab || undefined

  const periodType = queries?.periodType || undefined

  const statusColor = queries?.statusColor || undefined

  const contractType = queries?.contractType

  const contractStatus = queries?.contractStatus

  const queriesFormatted = {
    contractType,
    contractStatus,
    companyIds,
    companyId,
    storeIds,
    planogramIds,
    flag,
    status,
    storeId,
    planogramId,
    icon,
    viewMode,
    ean,
    negotiationType,
    statusControl,
    period,
    classification,
    category,
    supplier,
    statusReport,
    categories,
    searchDescription,
    searchEan,
    subCategories,
    segments,
    subSegments,
    productType,
    tab,
    userId,
    supplierId,
    periodType,
    type,
    statusColor,
    userIdString
  }

  return Object.fromEntries(
    Object.entries(queriesFormatted).filter(([, value]) => value !== undefined)
  )
}
