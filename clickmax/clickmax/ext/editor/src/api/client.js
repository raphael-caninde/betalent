
const client = async (endpoint, config) => {
  const _endpoint = endpoint.includes('/') ? endpoint : `/${endpoint}`

  const url = `${import.meta.env.VITE_EDITOR_API_URL}${_endpoint}`

  const defaultHeaders = { 'Content-Type': 'application/json' }

  let headers = defaultHeaders

  if (config.headers) {
    headers = { ...defaultHeaders, ...config.headers }
  }

  return fetch(url, {
    credentials: 'include',
    ...config,
    headers: { ...headers },
  })
}

const ClientApi = {
  /**
 *
 * @param {string} endpoint
 * @param {Record<string, unknown>} body
 * @param {RequestInit} config
 */
  get (endpoint, config) {
    return client(endpoint, {
      ...config,
      method: 'GET',
    })
  },

  /**
 *
 * @param {string} endpoint
 * @param {Record<string, unknown>} body
 * @param {RequestInit} config
 */
  post (endpoint, body, config) {
    return client(endpoint, {
      ...config,
      method: 'POST',
      body: JSON.stringify(body)
    })
  },

  /**
 *
 * @param {string} endpoint
 * @param {Record<string, unknown>} body
 * @param {RequestInit} config
 */
  put (endpoint, body, config) {
    return client(endpoint, {
      ...config,
      method: 'PUT',
      body: JSON.stringify(body)
    })
  },

  /**
 *
 * @param {string} endpoint
 * @param {Record<string, unknown>} body
 * @param {RequestInit} config
 */
  delete (endpoint, body, config) {
    return client(endpoint, {
      ...config,
      method: 'DELETE',
      body: JSON.stringify(body)
    })
  }
}

export default ClientApi
