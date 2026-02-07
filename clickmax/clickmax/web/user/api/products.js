import { ProductApi } from './api'

const ProductsApi = {
  /**
   *
   * @param {projectId:string} payload
   *
   */
  async listAll ({ projectId }) {
    try {
      const response = await ProductApi.get(`/products?projectId=${projectId}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (err) {
      return { ok: false }
    }
  },

  async create (payload) {
    const response = await ProductApi.post(`/products?projectId=${payload.projectId}`, payload)

    const data = await response.json()

    if (response.ok) {
      return { ok: true, ...data }
    }

    return {
      error: true,
      code: 'INTERNAL_ERROR',
      field: '',
    }
  },

  async createOffer (payload) {
    const response = await ProductApi.post('/offers', payload)

    const data = await response.json()

    if (response.ok) {
      return { ok: true, ...data }
    }

    return {
      error: true,
      code: 'INTERNAL_ERROR',
      field: '',
    }
  },

  /**
 *
 * @param {string} payload
 *
 */
  async show (projectId) {
    try {
      const response = await ProductApi.get(`/products/${projectId}`)

      const data = await response.json()

      if (response.ok) {
        return data.project
      }

      return {}
    } catch (err) {
      return { ok: false }
    }
  },

  /**
 *
 * @param {string} payload
 *
 */
  async showOffer (productId) {
    try {
      const response = await ProductApi.get(`/offers/${productId}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return {}
    } catch (err) {
      return { ok: false }
    }
  },
  /**
   *
   * @param {productId:string} payload
   *
   */
  async editOffer ({ productId, ...payload }) {
    try {
      const response = await ProductApi.put(`/offers/${productId}`, payload)

      if (!response.ok) {
        return { ok: false }
      }

      return { ok: true }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },
  async deleteOffer (productId) {
    try {
      const response = await ProductApi.delete(
          `/offers/${productId}`
      )

      if (!response.ok) {
        return { ok: false }
      }

      return { ok: true }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },
}

export default ProductsApi
