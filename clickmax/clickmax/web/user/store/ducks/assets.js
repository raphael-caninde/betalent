import { EditorV2Api } from '@/api'
import { proxy } from 'valtio'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  listAll: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
    meta: {
      pages: null,
      items: null
    },
    count: {
      all: 0,
      connecting: 0,
      connected: 0,
      disconnected: 0,
    },
  },
  listRecentFiles: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
    meta: {
      pages: null,
      items: null
    },
    count: {
      all: 0,
      connecting: 0,
      connected: 0,
      disconnected: 0,
    },
  },
  showInfoAssets: {
    isLoading: false,
    data: [],
    firstLoading: true,
  },
  show: {
    isLoading: false,
    data: [],
    firstLoading: true,
  },
  edit: {
    edited: false,
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  create: {
    isLoading: false,
    isSuccess: false,
    payload: undefined,
    creating: false,
    refetch: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  upload: {
    isLoading: false,
    isSuccess: false,
    payload: undefined,
    creating: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  remove: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  listAllFolders: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
    count: {
      all: 0,
      connecting: 0,
      connected: 0,
      disconnected: 0,
    },
  },
  showFolder: {
    isLoading: false,
    data: undefined,
    firstLoading: true,
  },
  editFolder: {
    edited: false,
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  createFolder: {
    isLoading: false,
    isSuccess: false,
    payload: undefined,
    creating: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  deleteFolder: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  refetch: false,
})

export const assetsActions = {
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await EditorV2Api.listAll(payload)

    state.listAll.isSuccess = true
    state.listAll.data = response.data

    if (state.listAll.firstLoading && response) {
      state.listRecentFiles.data = response.data
      state.listRecentFiles.meta.pages = response.meta?.countPages
      state.listRecentFiles.meta.items = response.meta?.countItens
    }

    state.listAll.meta.pages = response.meta?.countPages
    state.listAll.meta.items = response.meta?.countItens

    state.listAll.firstLoading = false
    state.listAll.isLoading = false

    state.refetch = false
  },

  async listRecentFiles (payload) {
    state.listRecentFiles.isSuccess = false
    state.listRecentFiles.isLoading = true

    const response = await EditorV2Api.listAll(payload)

    state.listRecentFiles.isSuccess = true
    state.listRecentFiles.data = response.data

    state.listRecentFiles.meta.pages = response.meta?.countPages
    state.listRecentFiles.meta.items = response.meta?.countItens

    state.listRecentFiles.firstLoading = false
    state.listRecentFiles.isLoading = false

    state.refetch = false
  },

  async show (payload) {
    state.show.isLoading = true
    state.edit.isSuccess = false

    const response = await EditorV2Api.show(payload)

    state.show.data = response
    state.show.isLoading = false
    state.show.firstLoading = false

    return { response }
  },

  async upload ({ file }) {
    state.upload.error = false
    state.upload.isLoading = true
    state.upload.isSuccess = false

    const signedUrlData = await EditorV2Api.uploadAsset(file.type)
    state.upload.data = signedUrlData.finalUrl

    const response = await EditorV2Api.signed(signedUrlData.signedUrl, file)

    if (response.ok) {
      state.upload.isSuccess = true
      state.upload.isLoading = false

      return { isSuccess: true, response: state.upload.data }
    }

    if (response.error) {
      state.upload.error = response
      state.upload.isLoading = false

      return { isSuccess: false, error: state.upload.error }
    }
  },

  /**
 *
 * @param {{path:string,name:string,type:string,alt:string,folderId:string,projectId:string}} payload
 *
 */
  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined
    state.refetch = false

    const response = await EditorV2Api.create(payload)

    if (response.error) {
      state.create.error = response
      state.create.isLoading = false

      return { isSuccess: false, error: state.create.error }
    }

    if (response.ok) {
      state.create.isSuccess = true
      state.refetch = true
    }

    state.create.isLoading = false
    state.create.creating = false
    return { isSuccess: state.create.isSuccess }
  },

  async edit (payload) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.refetch = false
    state.edit.error = undefined

    const response = await EditorV2Api.edit(payload)

    if (response.ok) {
      state.edit.isSuccess = true
      state.refetch = true
    }

    if (response.error) {
      state.edit.error = response
      state.edit.isLoading = false

      return { isSuccess: false, error: state.edit.error }
    }

    state.edit.isLoading = false
    state.edit.edited = false

    return { isSuccess: state.edit.isSuccess, response }
  },

  /**
   *
   * @param {{domainId:string}} payload
   *
   */
  async remove (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.refetch = false
    state.remove.error = undefined

    const response = await EditorV2Api.delete(payload)

    if (response.ok) {
      state.remove.isSuccess = true
      state.refetch = true
    }

    if (response.error) {
      state.remove.error = response
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    state.remove.isLoading = false
    return { isSuccess: state.remove.isSuccess }
  },

  async showInfoAssets (payload) {
    state.showInfoAssets.isLoading = true
    state.showInfoAssets.isSuccess = false

    const response = await EditorV2Api.showProjectAssets(payload)

    state.showInfoAssets.data = response
    state.showInfoAssets.isLoading = false
    state.showInfoAssets.firstLoading = false

    return { response }
  },

  /**
 *
 * @param {{projectId:string,name:string}} payload
 *
 */
  async createFolder (payload) {
    state.createFolder.isSuccess = false
    state.createFolder.isLoading = true
    state.createFolder.error = undefined

    const response = await EditorV2Api.createFolder(payload)

    if (response.error) {
      state.createFolder.error = response
      state.createFolder.isLoading = false

      return { isSuccess: false, error: state.createFolder.error }
    }

    state.createFolder.isSuccess = true
    state.refetch = true

    state.createFolder.isLoading = false
    state.createFolder.creating = false
    return { isSuccess: true, error: false }
  },

  async listAllFolders (payload) {
    state.listAllFolders.isSuccess = false
    state.listAllFolders.isLoading = true

    const response = await EditorV2Api.listAllFolders(payload)

    state.listAllFolders.isSuccess = true
    state.listAllFolders.data = response

    state.listAllFolders.firstLoading = false
    state.listAllFolders.isLoading = false

    state.refetch = false
  },

  /**
   *
   * @param {{domainId:string}} payload
   *
   */
  async showFolder (payload) {
    state.showFolder.isLoading = true
    state.showFolder.isSuccess = false

    const response = await EditorV2Api.showFolder(payload)

    state.showFolder.data = response
    state.showFolder.isLoading = false
    state.showFolder.firstLoading = false

    return { response }
  },

  async editFolder (payload) {
    state.editFolder.isSuccess = false
    state.editFolder.isLoading = true
    state.refetch = false
    state.editFolder.error = undefined

    const response = await EditorV2Api.editFolder(payload)

    if (response.ok) {
      state.editFolder.isSuccess = true
      state.refetch = true
    }

    if (response.error) {
      state.editFolder.error = response
      state.editFolder.isLoading = false

      return { isSuccess: false, error: state.editFolder.error }
    }

    state.editFolder.isLoading = false
    state.editFolder.edited = false

    return { isSuccess: state.editFolder.isSuccess, response }
  },

  async deleteFolder (payload) {
    state.deleteFolder.isSuccess = false
    state.deleteFolder.isLoading = true
    state.refetch = false
    state.deleteFolder.error = undefined

    const response = await EditorV2Api.deleteFolder(payload)

    if (response.ok) {
      state.deleteFolder.isSuccess = true
      state.refetch = true
    }

    if (response.error) {
      state.deleteFolder.error = response
      state.deleteFolder.isLoading = false

      return { isSuccess: false, error: state.deleteFolder.error }
    }

    state.deleteFolder.isLoading = false
    return { isSuccess: state.deleteFolder.isSuccess }
  },

  setCurrent: (current) => {
    state.currentTab = current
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

  setCreating: (status = true) => {
    state.create.creating = status
  },

  setEdited: (status = true) => {
    state.edit.edited = status
  },

  setRefetch: (status = false) => {
    state.refetch = status
  },
}

export { state as assetsStore }
