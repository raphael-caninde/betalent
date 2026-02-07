import { proxy } from 'valtio'
import { PagesApi } from '@/api'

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
    data: undefined,
    creating: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined
  },
  edit: {
    edited: false,
    editedSeo: false,
    editedScript: false,
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined
  },
  show: {
    isLoading: false,
    data: undefined,
  },
  showInfo: {
    isLoading: false,
    data: undefined,
  },
  remove: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  duplicate: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  refetch: false,
  listAll: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
    meta: {
      pages: null,
      itens: null
    },
    count: {
      all: 0,
      advertorial: 0,
      capture: 0,
      sale: 0,
      downsell: 0,
      upsell: 0,
      presell: 0,
      thanks: 0,
      quiz: 0,
      termsPrivacy: 0,
      checkout: 0,
    },
  },
  listTemplates: {
    data: [],
    isLoading: false,
    firstLoading: true,
  },
  listTemplatesV2: {
    data: [],
    meta: {},
    isLoading: false,
    firstLoading: true,
  },
  listOnlyTemplates: {
    data: [],
    meta: {},
    isLoading: false,
    firstLoading: true,
  },
  showTemplatePack: {
    data: [],
    meta: {},
    isLoading: false,
    firstLoading: true,
  },
  orders: {
    type: 'default',
    order: 'default',
  },
  recreate: {
    isLoading: false,
    selectedTemplate: null,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  pageFilters: {
    isLoading: false,
    data: undefined,
    firstLoading: true,
  },
  currentTab: 'All',
  changeFavicon: {
    loading: false,
    error: false,
    success: false,
    data: null,
    progress: 0
  },
  seoImage: {
    loading: false,
    error: false,
    success: false,
    data: null,
    progress: 0,
    remove: {
      isLoading: false,
      isSuccess: false,
      /**
      * @type {undefined | ErrorData}
      */
      error: undefined,
    },
  },
  changePackImage: {
    isLoading: false,
    error: false,
    success: false,
    data: null,
    progress: 0
  },
  changeThumbnail: {
    isLoading: false,
    error: false,
    success: false,
    data: null,
    progress: 0
  }
})

export const pageActions = {
  /**
  * @param {{projectSlug:string,page:string,perPage:string}} payload
  *
  */
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await PagesApi.listAll(payload)

    state.listAll.isSuccess = true
    state.listAll.data = response.data
    state.listAll.meta.pages = response.meta?.countPages
    state.listAll.meta.itens = response.meta?.countItens

    state.listAll.count.all = response.data?.length
    state.listAll.count.advertorial = response.data?.filter(
      domain => domain.type === 'Advertorial'
    ).length
    state.listAll.count.capture = response.data?.filter(
      domain => domain.type === 'Captura'
    ).length
    state.listAll.count.sale = response.data?.filter(
      domain => domain.type === 'Vendas'
    ).length
    state.listAll.count.downsell = response.data?.filter(
      domain => domain.type === 'Downsell'
    ).length
    state.listAll.count.upsell = response.data?.filter(
      domain => domain.type === 'Upsell'
    ).length
    state.listAll.count.presell = response.data?.filter(
      domain => domain.type === 'Presell'
    ).length
    state.listAll.count.thanks = response.data?.filter(
      domain => domain.type === 'Obrigado'
    ).length
    state.listAll.count.quiz = response.data?.filter(
      domain => domain.type === 'Quiz'
    ).length
    state.listAll.count.termsPrivacy = response.data?.filter(
      domain => domain.type === 'Termos/Privacidade'
    ).length
    state.listAll.count.checkout = response.data?.filter(
      domain => domain.type === 'Checkout'
    ).length

    state.listAll.isLoading = false
    state.listAll.firstLoading = false
    state.refetch = false
    state.edit.isSuccess = false
    state.create.isSuccess = false
    state.remove.isSuccess = false
  },

  /**
 *
 * @param {{projectSlug:string, pageSlug:string}} payload
 *
 */
  async show (payload) {
    state.show.isLoading = true

    const response = await PagesApi.show(payload)

    state.show.data = response

    state.show.isLoading = false
  },
  /**
 *
 * @param {{name:string, description:string, domainId:string, slug:string, type:string, projectSlug:string}} payload
 *
 */
  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await PagesApi.create(payload)

    if (response.error) {
      state.create.error = response
      state.create.isLoading = false

      return { isSuccess: false, error: state.create.error }
    }

    if (response.id) {
      state.create.data = response
      state.create.isSuccess = true
    }

    state.create.isLoading = false

    return { isSuccess: state.create.isSuccess, response }
  },
  async edit (payload) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    if (!payload.configs) {
      payload.configs = {}
    }

    const response = await PagesApi.edit(payload)

    if (response.error) {
      state.edit.error = response
      state.edit.isLoading = false

      return { isSuccess: false, error: state.edit.error }
    }

    if (response.ok) {
      state.edit.isSuccess = true
      state.edit.refetch = true
    }

    state.edit.isLoading = false

    state.edit.edited = false
    state.edit.editedSeo = false
    state.edit.editedScript = false

    return { isSuccess: state.edit.isSuccess }
  },

  async delete (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await PagesApi.delete(payload)

    if (response.error) {
      state.remove.error = response
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    if (response.ok) {
      state.remove.isSuccess = true
      state.refetch = true
    }

    state.remove.isLoading = false
    return { isSuccess: state.remove.isSuccess }
  },

  async duplicate (payload) {
    state.duplicate.isSuccess = false
    state.duplicate.isLoading = true
    state.duplicate.error = undefined

    const response = await PagesApi.duplicate(payload)

    if (response.error) {
      state.duplicate.error = response
      state.duplicate.isLoading = false

      return { isSuccess: false, error: state.duplicate.error }
    }

    if (response.ok) {
      state.duplicate.isSuccess = true
      state.refetch = true
    }

    state.duplicate.isLoading = false
    return { isSuccess: state.duplicate.isSuccess }
  },

  async listTemplates () {
    state.listTemplates.isLoading = true

    const response = await PagesApi.listTemplates()

    state.listTemplates.data = response.data
    state.listTemplates.isLoading = false
    state.listTemplates.firstLoading = false
  },

  async listTemplatesV2 ({
    page = 1,
    perPage = 10,
    order = 'DESC',
    column = 'created_at',
    packName = '',
    isMainPackPage = false,
    isTemplate = false,
    type = [],
    category = [],
    tags = [],
    search = '',
  } = {}) {
    state.listTemplatesV2.isLoading = true

    const response = await PagesApi.listTemplatesV2({
      page,
      perPage,
      order,
      column,
      packName,
      isMainPackPage,
      isTemplate,
      type,
      category,
      tags,
      search,
    })

    state.listTemplatesV2.data = response.data || []
    state.listTemplatesV2.meta = response.meta
    state.listTemplatesV2.isLoading = false
    state.listTemplatesV2.firstLoading = false
  },

  async listOnlyTemplates () {
    state.listOnlyTemplates.isLoading = true

    const response = await PagesApi.listOnlyTemplates()

    state.listOnlyTemplates.data = response.data || []
    state.listOnlyTemplates.meta = response.meta
    state.listOnlyTemplates.isLoading = false
    state.listOnlyTemplates.firstLoading = false
  },

  async showTemplatePack ({
    page = 1,
    perPage = 10,
    order = 'DESC',
    column = 'created_at',
    packName = '',
    isMainPackPage = false,
    type = [],
    category = [],
    tags = []
  } = {}) {
    state.showTemplatePack.isLoading = true

    const response = await PagesApi.showTemplatePack({
      page,
      perPage,
      order,
      column,
      packName,
      isMainPackPage,
      type,
      category,
      tags
    })

    state.showTemplatePack.data = response.data || []
    state.showTemplatePack.meta = response.meta
    state.showTemplatePack.isLoading = false
    state.showTemplatePack.firstLoading = false
  },

  /**
   *
   * @param {{projectSlug:string}} payload
   *
   */
  async getPagesFilters (payload) {
    state.pageFilters.isLoading = true

    const response = await PagesApi.getPageFilters(payload)

    state.pageFilters.data = response.data
    state.pageFilters.isLoading = false
    state.pageFilters.firstLoading = false

    return { response }
  },

  /**
 *
 * @param {{ projectSlug:string, pageSlug:string, templateId:string }} payload
 *
 */
  async recreate (payload) {
    state.recreate.isLoading = true
    state.recreate.error = undefined

    const response = await PagesApi.recreate(payload)

    if (response.error) {
      state.recreate.error = response
      state.recreate.isLoading = false

      return { isSuccess: false, error: state.recreate.error }
    }

    state.recreate.isLoading = false

    return { ok: response.ok }
  },

  setRefetch: (status = true) => {
    state.refetch = status
  },

  setCreating: (status = true) => {
    state.create.creating = status
  },

  setEdited: (status = true) => {
    state.edit.edited = status
    state.edit.editedSeo = false
    state.edit.editedScript = false
  },

  setEditedSeo: (status = true) => {
    state.edit.editedSeo = status
    state.edit.edited = false
    state.edit.editedScript = false
  },

  setEditedScript: (status = true) => {
    state.edit.editedScript = status
    state.edit.editedSeo = false
    state.edit.edited = false
  },

  setOrder: (status = 'default') => {
    state.orders.type = status
    if (state.orders.order === 'default') {
      state.orders.order = 'asc'
    } else if (state.orders.order === 'asc') {
      state.orders.order = 'desc'
    } else {
      state.orders.order = 'default'
    }
  },

  setCurrent: (current) => {
    state.currentTab = current
  },

  setSelectedTemplate: (template) => {
    state.recreate.selectedTemplate = template
  },

  resetShow () {
    state.show.data = undefined
  },

  resetList: () => {
    state.listAll.data = undefined
    state.listAll.firstLoading = true
  },
  /**
 *
 * @param {projectSlug:string, pageSlug:string, file:object} payload
 *
 */
  async changeFavicon ({ projectSlug, pageSlug, file }) {
    state.changeFavicon.error = false
    state.changeFavicon.loading = true

    const signedUrlData = await PagesApi.getChangeFaviconSignedUrl(projectSlug, pageSlug, file.type)
    state.changeFavicon.data = signedUrlData.finalUrl

    const data = await PagesApi.changeFavicon(signedUrlData.signedUrl, file)

    if (data.error) {
      state.changeFavicon.error = true
    }

    state.changeFavicon.loading = false
    state.changeFavicon.success = true
    state.changeFavicon.progress = 0
    this.show({ projectSlug, pageSlug })

    return { ok: !data.error }
  },
  /**
 *
 * @param {projectSlug:string, pageSlug:string, file:object} payload
 *
 */
  async changeSeoImage ({ projectSlug, pageSlug, file }) {
    state.seoImage.error = false
    state.seoImage.loading = true

    const signedUrlData = await PagesApi.getSeoImageUrl(projectSlug, pageSlug, file.type)
    state.seoImage.data = signedUrlData.finalUrl

    const data = await PagesApi.changeSeoImage(signedUrlData.signedUrl, file)

    if (data.error) {
      state.seoImage.error = true
    }

    state.seoImage.loading = false
    state.seoImage.success = true
    state.seoImage.progress = 0
    this.show({ projectSlug, pageSlug })

    return { ok: !data.error }
  },
  /**
 *
 * @param {projectSlug:string, pageSlug:string} payload
 *
 */
  async deleteFavicon (payload) {
    state.seoImage.remove.isSuccess = false
    state.seoImage.remove.isLoading = true
    state.changeFavicon.loading = true
    state.seoImage.remove.error = undefined

    const response = await PagesApi.removeFavicon(payload)

    if (response.error) {
      state.seoImage.remove.error = response
      state.seoImage.remove.isLoading = false

      return { isSuccess: false, error: state.seoImage.remove.error }
    }

    if (response.ok) {
      state.changeFavicon.data = null
      this.show(payload)
      state.seoImage.remove.isSuccess = true
      state.changeFavicon.loading = false
    }

    state.remove.isLoading = false

    return { isSuccess: state.remove.isSuccess }
  },
  /**
 *
 * @param {projectSlug:string, pageSlug:string} payload
 *
 */
  async deleteSeoImage (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.seoImage.loading = true
    state.remove.error = undefined

    const response = await PagesApi.removeSeoImage(payload)

    if (response.error) {
      state.remove.error = response
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    if (response.ok) {
      state.seoImage.data = null
      this.show(payload)
      state.remove.isSuccess = true
      state.seoImage.loading = false
    }

    state.remove.isLoading = false

    return { isSuccess: state.remove.isSuccess }
  },

  async changePackImage ({ projectSlug, pageSlug, file }) {
    state.changePackImage.error = false
    state.changePackImage.isLoading = true
    const signedUrlData = await PagesApi.packImage(projectSlug, pageSlug, file.type)
    state.changePackImage.data = signedUrlData.finalUrl

    const data = await PagesApi.signed(signedUrlData.signedUrl, file)

    if (data.error) {
      state.changePackImage.error = true
    }

    state.changePackImage.isLoading = false
    state.changePackImage.success = true

    return { isSuccess: state.changePackImage.success }
  },

  async changeThumbnail ({ projectSlug, pageSlug, file }) {
    state.changeThumbnail.error = false
    state.changeThumbnail.isLoading = true
    const signedUrlData = await PagesApi.thumbnail(projectSlug, pageSlug, file.type)
    state.changeThumbnail.data = signedUrlData.finalUrl

    const data = await PagesApi.signed(signedUrlData.signedUrl, file)

    if (data.error) {
      state.changeThumbnail.error = true
    }

    state.changeThumbnail.isLoading = false
    state.changeThumbnail.success = true

    return { isSuccess: state.changeThumbnail.success }
  },

  async showInfo (payload) {
    state.showInfo.isLoading = true

    const response = await PagesApi.showInfo(payload)

    if (response.error) {
      state.showInfo.isLoading = false
      state.showInfo.data = undefined

      return { isSuccess: false, error: response.error }
    }

    state.showInfo.data = response.page

    state.showInfo.isLoading = false
  },
}

export { state as pageStore }
