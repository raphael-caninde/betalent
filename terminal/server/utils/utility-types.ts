// eslint-disable-next-line @typescript-eslint/no-explicit-any
type QueryValue = string | number | undefined | null | boolean | Array<QueryValue> | Record<string, any>
type QueryObject = Record<string, QueryValue | QueryValue[]>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface EventHandlerRequest<Body = any> {
  body?: Body
  query?: QueryObject
  routerParams?: Record<string, string>
}

export interface Meta {
  totalItems: number
  totalPages: number
  currentPage: number
  hasNextPage: boolean
}
