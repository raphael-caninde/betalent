// This file must be a .js file because orval fails to transpile the mutator.ts

import { api } from '../api/api'

/**
 * @template T
 * @param {{
 *   url: string;
 *   method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
 *   params?: any;
 *   data?: unknown;
 *   headers?: HeadersInit;
 *   responseType?: string;
 * }} options
 *
 * @returns {Promise<T>}
 */
async function customInstance ({ url, method, params, data, headers }, baseURL) {
  const formattedParams = new URLSearchParams()
  for (const key in params) {
    if (typeof params[key] === 'object') {
      if (Array.isArray(params[key])) {
        params[key]?.map(item => formattedParams.append(key, item))
      } else {
        formattedParams.append(key, JSON.stringify(params[key]))
      }
    } else {
      formattedParams.append(key, params[key])
    }
  }

  const response = await api(
    url + (params ? '?' + formattedParams : ''),
    {
      credentials: 'include',
      method,
      headers,
      ...(data ? { body: JSON.stringify(data) } : {}),
    },
    baseURL
  )

  try {
    return await response.clone().json()
  } catch (e) {
    return await response.clone().text()
  }
}

/**
 * @template T
 * @param {{
 *   url: string;
 *   method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
 *   params?: any;
 *   data?: unknown;
 *   headers?: HeadersInit;
 *   responseType?: string;
 * }} options
 *
 * @returns {Promise<T>}
 */
export const crmInstance = args =>
  customInstance(args, process.env.NEXT_PUBLIC_CLICKMAX_CRM_URI)

/**
 * @template T
 * @param {{
 *   url: string;
 *   method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
 *   params?: any;
 *   data?: unknown;
 *   headers?: HeadersInit;
 *   responseType?: string;
 * }} options
 *
 * @returns {Promise<T>}
 */
export const productsInstance = args =>
  customInstance(args, process.env.NEXT_PUBLIC_CLICKMAX_PRODUCTS_URI)

/**
 * @template T
 * @param {{
 *   url: string;
 *   method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
 *   params?: any;
 *   data?: unknown;
 *   headers?: HeadersInit;
 *   responseType?: string;
 * }} options
 *
 * @returns {Promise<T>}
 */
export const paymentsInstance = args =>
  customInstance(args, process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_URI)

/**
 * @template T
 * @param {{
 *   url: string;
 *   method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
 *   params?: any;
 *   data?: unknown;
 *   headers?: HeadersInit;
 *   responseType?: string;
 * }} options
 *
 * @returns {Promise<T>}
 */
export const workflowInstance = args =>
  customInstance(args, process.env.NEXT_PUBLIC_CLICKMAX_WORKFLOW_URI)

/**
 * @template T
 * @param {{
 *   url: string;
 *   method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
 *   params?: any;
 *   data?: unknown;
 *   headers?: HeadersInit;
 *   responseType?: string;
 * }} options
 *
 * @returns {Promise<T>}
 */
export const membersAreaInstance = args =>
  customInstance(args, process.env.NEXT_PUBLIC_CLICKMAX_MEMBERS_AREA_URI)

/**
 * @template T
 * @param {{
 *   url: string;
 *   method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
 *   params?: any;
 *   data?: unknown;
 *   headers?: HeadersInit;
 *   responseType?: string;
 * }} options
 *
 * @returns {Promise<T>}
 */
export const affiliatesInstance = args =>
  customInstance(args, process.env.NEXT_PUBLIC_CLICKMAX_AFFILIATES_URI)

/**
 * @template T
 * @param {{
 *   url: string;
 *   method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
 *   params?: any;
 *   data?: unknown;
 *   headers?: HeadersInit;
 *   responseType?: string;
 * }} options
 *
 * @returns {Promise<T>}
 */
export const hermesInstance = args =>
  customInstance(args, process.env.NEXT_PUBLIC_CLICKMAX_HERMES_URI)
