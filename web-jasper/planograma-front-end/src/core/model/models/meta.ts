export interface Meta {
  currentPage: number
  from: number
  lastPage: number
  path: string
  perPage: number
  to: number
  total: number
}

export function metaFromJson(json: Record<string, any>): Meta {
  return {
    currentPage: json?.current_page,
    from: json?.from,
    lastPage: json?.last_page,
    path: json?.path,
    perPage: json?.per_page,
    to: json?.to,
    total: json?.total
  }
}
