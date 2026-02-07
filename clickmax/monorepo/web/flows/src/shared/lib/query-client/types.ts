import type {
  DefaultError,
  EnsureQueryDataOptions,
  QueryKey,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query'

export type ExtendQueryOptions<
  TQueryFnData = unknown,
  TError = DefaultError,
  TData = TQueryFnData,
  TQueryKey extends QueryKey = QueryKey,
> = Omit<UseQueryOptions<TQueryFnData, TError, TData, TQueryKey>, 'queryKey' | 'queryFn'>

export type GetQueryOptions<
  TData = unknown,
  TError = DefaultError,
  TQueryKey extends QueryKey = QueryKey,
> = (
  extraOptions?: ExtendQueryOptions<TData, TError, TData, TQueryKey>,
) => EnsureQueryDataOptions<TData, TError, TData, TQueryKey>

export type QueryOptionsParams<
  TData = unknown,
  TError = DefaultError,
  TQueryKey extends QueryKey = QueryKey,
  Params = never,
> = (params: Params) => EnsureQueryDataOptions<TData, TError, TData, TQueryKey>

export type GetQueryOptionsParams<
  TData = unknown,
  TError = DefaultError,
  TQueryKey extends QueryKey = QueryKey,
  Params = never,
> = (
  params: Params,
  extraOptions?: ExtendQueryOptions<TData, TError, TData, TQueryKey>,
) => EnsureQueryDataOptions<TData, TError, TData, TQueryKey>

export type UseQueryFn<
  TData = unknown,
  TError = DefaultError,
  TQueryKey extends QueryKey = QueryKey,
> = (options?: ExtendQueryOptions<TData, TError, TData, TQueryKey>) => UseQueryResult<TData, TError>

export type UseQueryParamsFn<
  TData = unknown,
  TError = DefaultError,
  TQueryKey extends QueryKey = QueryKey,
  Params = never,
> = (
  params: Params,
  options?: ExtendQueryOptions<TData, TError, TData, TQueryKey>,
) => UseQueryResult<TData, TError>
