import { proxy } from 'valtio'
import { ProductsApi } from '@/api'
import * as ProductsQuery from '@/query/products'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  create: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  createOffer: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  uploadDeliverable: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  createDeliverable: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  createDeliverable2xx: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  updateDeliverable: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  listAll: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
    meta: {
      pages: null,
      itens: null,
    },
  },
  listCoProduct: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  editOffer: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
    data: undefined,
  },
  updateOfferCheckoutImages: {
    type: null,
    loadingCover: false,
    loadingSide: false,
    loadingProduct: false,
    error: false,
    success: false,
    data: null,
    progress: 0,
  },
  archiveOffer: {
    firstLoading: true,
    isLoading: false,
    error: false,
    success: false,
    data: {},
  },
  show: {
    isLoading: false,
    data: undefined,
  },
  showOffer: {
    firstLoading: true,
    isLoading: false,
    data: undefined,
  },
  refetch: false,
  remove: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
    productName: undefined,
  },
  removeImage: {
    isLoading: false,
    isSuccess: false,
    type: null,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
    productName: undefined,
  },
  createMembershipOffer: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  listInternalProducts: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
})

export const productActions = {
  /**
   *
   * @param {projectId:string} payload
   *
   */
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await ProductsQuery.getProducts(payload)

    state.listAll.firstLoading = false
    state.listAll.isSuccess = true
    state.create.isSuccess = false
    state.listAll.data = response
    state.listAll.isLoading = false
  },
  async listCoProduct (payload) {
    state.listCoProduct.isSuccess = false
    state.listCoProduct.isLoading = true

    const response = await ProductsQuery.getCoproductions(payload)

    state.listCoProduct.firstLoading = false
    state.listCoProduct.isSuccess = true
    state.create.isSuccess = false
    state.listCoProduct.data = response
    state.listCoProduct.isLoading = false
  },
  async create (createProductBody) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await ProductsQuery.createProduct(createProductBody)

    if (response.error) {
      state.create.error = response.error
      state.create.isLoading = false

      return { isSuccess: false, error: state.create.error }
    }
    state.create.isSuccess = true
    state.refetch = true
    state.create.isLoading = false

    return { isSuccess: state.create.isSuccess, response }
  },
  async createOffer (createOfferBody) {
    state.createOffer.isSuccess = false
    state.createOffer.isLoading = true
    state.createOffer.error = undefined

    const response = await ProductsQuery.createOffer(createOfferBody)

    if (response.error) {
      state.createOffer.error = response.error
      state.createOffer.isLoading = false

      return { isSuccess: false, error: state.createOffer.error }
    }

    state.createOffer.isSuccess = true
    state.refetch = true
    state.createOffer.isLoading = false
    return { isSuccess: state.createOffer.isSuccess, response }
  },

  async uploadDeliverable (id, file) {
    state.uploadDeliverable.isSuccess = false
    state.uploadDeliverable.isLoading = true
    state.refetch = false

    try {
      const signedUrlData = await ProductsQuery.getOfferUploads(id, {
        type: 'deliverable',
        mimetype: file?.type,
      })

      const response = await fetch(signedUrlData.signedUrl, {
        method: 'PUT',
        body: file,
      })

      if (!response.ok) {
        throw new Error(`Upload failed, ${response.status}: ${response.statusText}`)
      }

      state.uploadDeliverable.isLoading = false
      state.uploadDeliverable.isSuccess = true
      return { isSuccess: true, response: signedUrlData?.url }
    } catch (error) {
      state.uploadDeliverable.isSuccess = false
      state.uploadDeliverable.isLoading = false
      return { isSuccess: false, error: error.message, response: null }
    }
  },

  async createDeliverable (id, file, createDeliverableBody) {
    state.createDeliverable.isSuccess = false
    state.createDeliverable.isLoading = true
    state.createDeliverable.error = undefined
    state.refetch = false

    const signedUrlData = await ProductsQuery.getOfferUploads(id, {
      type: 'deliverable',
      mimetype: file?.type,
    })

    await fetch(signedUrlData.signedUrl, {
      method: 'PUT',
      body: file.file,
    })

    const fileInfo = {
      url: signedUrlData.url,
      size: file.size,
      type: file.type,
    }

    const newData = {
      offerId: id,
      ...fileInfo,
      title: createDeliverableBody.title,
      description: createDeliverableBody.description,
      category: 'file'
    }

    const response = await ProductsQuery.createDeliverable(newData)

    if (response.error) {
      state.createDeliverable.error = response.error
      state.createDeliverable.isLoading = false

      return { isSuccess: false, error: state.createDeliverable.error }
    }

    state.createDeliverable.isSuccess = true
    state.refetch = true
    state.createDeliverable.isLoading = false
    state.createDeliverable.data = response

    return { isSuccess: state.createDeliverable.isSuccess, response }
  },

  async createDeliverable2xx ({ createDeliverableBody }) {
    state.createDeliverable2xx.isSuccess = false
    state.createDeliverable2xx.isLoading = true
    state.createDeliverable2xx.error = undefined
    state.refetch = false

    const response = await ProductsQuery.createDeliverable(createDeliverableBody)

    if (response.error) {
      state.createDeliverable2xx.error = response.error
      state.createDeliverable2xx.isLoading = false

      return { isSuccess: false, error: state.createDeliverable2xx.error }
    }

    state.createDeliverable2xx.data = response
    state.createDeliverable2xx.isSuccess = true
    state.refetch = true
    state.createDeliverable2xx.isLoading = false

    return { isSuccess: state.createDeliverable2xx.isSuccess, response }
  },
  /**
   *
   * @param {projectId:string} payload
   *
   */
  async show (payload) {
    state.show.isLoading = true

    const response = await ProductsApi.show(payload)

    state.show.data = response

    state.show.isLoading = false
  },

  /**
   *
   * @param {productId:string} payload
   *
   */
  async showOffer (payload) {
    state.showOffer.isLoading = true
    state.showOffer.data = undefined

    const response = await ProductsQuery.getOffer(payload)

    state.showOffer.data = response

    state.showOffer.firstLoading = false

    state.showOffer.isLoading = false
  },

  async editOffer ({ id, updateOfferBody }) {
    state.editOffer.isSuccess = false
    state.editOffer.isLoading = true
    state.editOffer.error = undefined

    const response = await ProductsQuery.updateOffer(id, updateOfferBody)

    if (response.error) {
      state.editOffer.error = response
      state.editOffer.isLoading = false

      return { isSuccess: false, error: state.editOffer.error }
    }

    state.showOffer.data = undefined
    state.editOffer.isSuccess = true
    state.editOffer.isLoading = false
    state.editOffer.edited = false

    return { isSuccess: state.editOffer.isSuccess, response }
  },
  async updateOfferCheckoutImages (id, { type, mimetype }) {
    state.updateOfferCheckoutImages.error = false
    state.refetch = false

    if (type === 'checkoutCover') {
      state.updateOfferCheckoutImages.loadingCover = true
      state.updateOfferCheckoutImages.type = 'cover'
    } else if (type === 'checkoutSide') {
      state.updateOfferCheckoutImages.loadingSide = true
      state.updateOfferCheckoutImages.type = 'side'
    } else {
      state.updateOfferCheckoutImages.loadingProduct = true
      state.updateOfferCheckoutImages.type = 'product'
    }

    const signedUrlData = await ProductsQuery.getOfferUploads(id, {
      type,
      mimetype: mimetype.type,
    })

    state.updateOfferCheckoutImages.data = signedUrlData.url

    await fetch(signedUrlData.signedUrl, {
      method: 'PUT',
      body: mimetype,
    })

    const response = await ProductsQuery.updateOfferCheckoutImages(id, {
      imageType: state.updateOfferCheckoutImages.type,
      size: mimetype.size,
      title: mimetype.name,
      type: mimetype.type,
    })

    if (response.error) {
      state.updateOfferCheckoutImages.error = response.error
      state.updateOfferCheckoutImages.loadingCover = false
      state.updateOfferCheckoutImages.loadingSide = false
      state.updateOfferCheckoutImages.loadingProduct = false
      state.updateOfferCheckoutImages.type = null

      return { isSuccess: false, error: state.updateOfferCheckoutImages.error }
    }
    state.updateOfferCheckoutImages.success = true
    state.refetch = true
    state.updateOfferCheckoutImages.loadingCover = false
    state.updateOfferCheckoutImages.loadingSide = false
    state.updateOfferCheckoutImages.loadingProduct = false
    state.updateOfferCheckoutImages.type = null
    state.updateOfferCheckoutImages.progress = 0
    state.updateOfferCheckoutImages.data = response

    return { isSuccess: state.updateOfferCheckoutImages.success, response }
  },
  async archiveOffer (id) {
    state.archiveOffer.success = false
    state.archiveOffer.isLoading = true
    state.archiveOffer.error = undefined

    const response = await ProductsQuery.archiveOffer(id)

    if (response.error) {
      state.archiveOffer.error = response.error
      state.archiveOffer.isLoading = false

      return { success: false, error: state.archiveOffer.error }
    }

    state.archiveOffer.data = response
    state.archiveOffer.success = true
    state.archiveOffer.isLoading = false

    return { success: true, error: null }
  },
  async updateDeliverable ({ id, updateDeliverableBody }) {
    state.refetch = false
    state.updateDeliverable.isSuccess = false
    state.updateDeliverable.isLoading = true
    state.updateDeliverable.error = undefined

    const response = await ProductsQuery.updateDeliverable(id, updateDeliverableBody)

    if (response.error) {
      state.updateDeliverable.error = response.error
      state.updateDeliverable.isLoading = false

      return { isSuccess: false, error: state.updateDeliverable.error }
    }
    state.updateDeliverable.isSuccess = true
    state.refetch = true
    state.updateDeliverable.isLoading = false
    return { isSuccess: state.updateDeliverable.isSuccess, response }
  },
  setEdited: (status = true, payload) => {
    state.edit.edited = status

    if (payload) {
      state.edit.payload.active = payload.active
    }
  },
  async deleteOffer (productId) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined
    state.refetch = false

    const response = await ProductsQuery.deleteOffer(productId)

    if (response.error) {
      state.remove.error = response.error
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }
    state.remove.isSuccess = true
    state.remove.isLoading = false
    return { isSuccess: state.remove.isSuccess, response }
  },
  async deleteDeliverable (id) {
    state.refetch = false
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await ProductsQuery.deleteDeliverable(id)

    if (response.error) {
      state.remove.error = response.error
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }
    state.remove.isSuccess = true
    state.refetch = true
    state.remove.isLoading = false
    return { isSuccess: state.remove.isSuccess, response }
  },
  async deleteImage (id, type) {
    state.refetch = false
    state.removeImage.isSuccess = false
    state.removeImage.isLoading = true
    state.removeImage.error = undefined

    if (type === 'checkoutCover') {
      state.removeImage.type = 'cover'
    } else if (type === 'checkoutSide') {
      state.removeImage.type = 'side'
    } else {
      state.removeImage.type = 'product'
    }

    const response = await ProductsQuery.updateOfferCheckoutImages(id, {
      imageType: state.removeImage.type,
      size: null,
      title: null,
      type: null,
    })

    if (response.error) {
      state.removeImage.error = response.error
      state.removeImage.isLoading = false

      return { isSuccess: false, error: state.removeImage.error }
    }
    state.removeImage.isSuccess = true
    state.refetch = true
    state.removeImage.isLoading = false
    return { isSuccess: state.removeImage.isSuccess, response }
  },
  async createMembershipOffer (offerId, membershipData) {
    state.refetch = false
    state.createMembershipOffer.isSuccess = false
    state.createMembershipOffer.isLoading = true
    state.createMembershipOffer.error = undefined

    const response = await ProductsQuery.createMembershipOffer(offerId, membershipData)

    if (response.error) {
      state.createMembershipOffer.error = response.error
      state.createMembershipOffer.isLoading = false

      return { isSuccess: false, error: state.createMembershipOffer.error }
    }
    state.createMembershipOffer.isSuccess = true
    state.refetch = true
    state.createMembershipOffer.isLoading = false
    return { isSuccess: state.createMembershipOffer.isSuccess }
  },
  async listInternalProducts () {
    state.listInternalProducts.isLoading = true

    const response = await ProductsQuery.getInternalProducts()

    if (response.error) {
      state.listInternalProducts.error = response
      state.listInternalProducts.firstLoading = false
      state.listInternalProducts.isSuccess = false
      state.listInternalProducts.isLoading = false
      return
    }

    state.listInternalProducts.data = response
    state.listInternalProducts.firstLoading = false
    state.listInternalProducts.isSuccess = true
    state.listInternalProducts.isLoading = false
  },
}

export { state as productStore }
