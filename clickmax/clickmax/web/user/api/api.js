/**
 *
 * @param {string} endpoint
 * @param {RequestInit} config
 * @param {string} baseUri
 * @param {string} credentials
 */
export const api = async (endpoint, config, baseUri) => {
  const isServer = typeof window === 'undefined'
  const _endpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const url = endpoint ? `${baseUri}${_endpoint}` : baseUri

  const isFormData = config.body instanceof FormData
  const defaultHeaders = !isFormData && config.body?.startsWith('{') ? { 'Content-Type': 'application/json' } : {}

  let headers = defaultHeaders
  let authCookie

  if (isServer) {
    const { cookies: nextCookies } = await import('next/headers')
    authCookie = nextCookies().get(process.env.CLICKMAX_API_COOKIE_NAME)
  }

  if (config.headers) {
    headers = { ...defaultHeaders, ...config.headers }
  }

  return fetch(url, {
    next: { cache: 'no-store' },
    credentials: config.credentials || 'same-origin',
    ...config,
    headers: { ...headers, Cookie: authCookie && `${authCookie.name}=${authCookie.value}` },
  })
}

/**
 *
 * @param {string} baseUri
 * @param {string} credentials
 * @returns {Object}
 */
const createApiFunctions = (baseUri, configs) => ({
  get: (endpoint, config) => api(endpoint, { ...config, ...configs, method: 'GET' }, baseUri),
  post: (endpoint, body, config) => api(endpoint, { ...config, ...configs, method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }, baseUri),
  put: (endpoint, body, config) => api(endpoint, { ...config, ...configs, method: 'PUT', body: JSON.stringify(body) }, baseUri),
  delete: (endpoint, body, config) => api(endpoint, { ...config, ...configs, method: 'DELETE', body: JSON.stringify(body) }, baseUri),
})

const AccountApi = createApiFunctions(process.env.NEXT_PUBLIC_CLICKMAX_ACCOUNTS_URI)
const ClientApi = createApiFunctions(process.env.NEXT_PUBLIC_CLICKMAX_API_URI)
const ProductApi = createApiFunctions(process.env.NEXT_PUBLIC_CLICKMAX_PRODUCTS_URI, { credentials: 'include' })
const CrmApi = createApiFunctions(process.env.NEXT_PUBLIC_CLICKMAX_CRM_URI, { credentials: 'include' })
const MembersAreaApi = createApiFunctions(process.env.NEXT_PUBLIC_CLICKMAX_MEMBERS_AREA_URI, { credentials: 'include' })
const EditorApi = createApiFunctions(process.env.NEXT_PUBLIC_CLICKMAX_EDITOR_API_URL, { credentials: 'include' })

export { AccountApi, ClientApi, ProductApi, CrmApi, EditorApi, MembersAreaApi }
