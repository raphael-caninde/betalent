import {
  type DefaultError,
  type EnsureQueryDataOptions,
  type QueryKey,
  useQuery,
} from '@tanstack/react-query'
import { baseQueryOptions } from './base'
import type {
  ExtendQueryOptions,
  GetQueryOptions,
  GetQueryOptionsParams,
  QueryOptionsParams,
  UseQueryFn,
  UseQueryParamsFn,
} from './types'

export function getQueryOptionsFactory<
  TData = unknown,
  TError = DefaultError,
  const TQueryKey extends QueryKey = QueryKey,
>(
  options: EnsureQueryDataOptions<TData, TError, TData, TQueryKey>,
  includeBaseOptions?: boolean,
): GetQueryOptions<TData, TError, TQueryKey>
export function getQueryOptionsFactory<
  TData = unknown,
  TError = DefaultError,
  const TQueryKey extends QueryKey = QueryKey,
  const Params = never,
>(
  options: QueryOptionsParams<TData, TError, TQueryKey, Params>,
  includeBaseOptions?: boolean,
): GetQueryOptionsParams<TData, TError, TQueryKey, Params>

export function getQueryOptionsFactory<
  TData = unknown,
  TError = DefaultError,
  const TQueryKey extends QueryKey = QueryKey,
  const Params = never,
>(
  options:
    | QueryOptionsParams<TData, TError, TQueryKey, Params>
    | EnsureQueryDataOptions<TData, TError, TData, TQueryKey>,
  includeBaseOptions = true,
) {
  if (typeof options === 'object')
    return (extraOptions?: ExtendQueryOptions<TData, TError, TData, TQueryKey>) => ({
      ...options,
      ...(includeBaseOptions && baseQueryOptions),
      ...extraOptions,
    })

  return (params: Params, extraOptions?: ExtendQueryOptions<TData, TError, TData, TQueryKey>) => ({
    ...options(params),
    ...(includeBaseOptions && baseQueryOptions),
    ...extraOptions,
  })
}

export function UseQueryFactory<
  TData = unknown,
  TError = DefaultError,
  const TQueryKey extends QueryKey = QueryKey,
>(
  options: EnsureQueryDataOptions<TData, TError, TData, TQueryKey>,
  includeBaseOptions?: boolean,
): [GetQueryOptions<TData, TError, TQueryKey>, UseQueryFn<TData, TError, TQueryKey>]

export function UseQueryFactory<
  TData = unknown,
  TError = DefaultError,
  const TQueryKey extends QueryKey = QueryKey,
  const Params = never,
>(
  options: QueryOptionsParams<TData, TError, TQueryKey, Params>,
  includeBaseOptions?: boolean,
): [
  GetQueryOptionsParams<TData, TError, TQueryKey, Params>,
  UseQueryParamsFn<TData, TError, TQueryKey, Params>,
]

export function UseQueryFactory<
  TData = unknown,
  TError = DefaultError,
  const TQueryKey extends QueryKey = QueryKey,
  const Params = never,
>(
  options:
    | QueryOptionsParams<TData, TError, TQueryKey, Params>
    | EnsureQueryDataOptions<TData, TError, TData, TQueryKey>,
  includeBaseOptions = true,
) {
  if (typeof options === 'object') {
    const getQueryOptions = getQueryOptionsFactory(options, includeBaseOptions)
    const useQueryFn = (_options?: ExtendQueryOptions<TData, TError, TData, TQueryKey>) => {
      return useQuery(getQueryOptions(_options))
    }

    return [getQueryOptions, useQueryFn]
  }

  const getQueryOptions = getQueryOptionsFactory(options, includeBaseOptions)
  const useQueryFn = (
    params: Params,
    _options?: ExtendQueryOptions<TData, TError, TData, TQueryKey>,
  ) => {
    return useQuery(getQueryOptions(params, _options))
  }

  return [getQueryOptions, useQueryFn]
}
