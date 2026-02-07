import { EditorApi } from './api'
import { queryParams } from '@/utils/queryParams'

const EditorV2Api = {
  /**
 *
 * @param {{page:string,perPage:string,folderId:string,type:string,column:string,order:string,searchText:string}} payload
 *
 */
  async listAll ({ page = 1, perPage = 10, projectId, folderId, type, order, searchText }) {
    try {
      const queryParamsObj = new URLSearchParams({
        page,
        perPage,
        projectId,
        ...(folderId && { folderId }),
        ...((order && order !== 'RECENT') && { order }),
        ...(searchText && { searchText }),
        ...(type && type.length && { type: type.join(',') }),
      })

      const response = await EditorApi.get(`/assets?${queryParamsObj.toString()}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async show ({ id }) {
    try {
      const response = await EditorApi.get(`/assets/${id}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  /**
 *
 * @param {{path:string,name:string,type:string,alt:string,folderId:string,projectId:string}} payload
 *
 */
  async create (payload) {
    try {
      const response = await EditorApi.post('/assets', payload)

      if (response.ok) {
        return response
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  /**
 *
 * @param {{folderId:string,name:string,alt:string}} payload
 *
 */
  async edit ({ id, payload }) {
    try {
      const response = await EditorApi.put(`/assets/${id}`, payload)

      if (response.ok) {
        return response
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async delete ({ id }) {
    try {
      const response = await EditorApi.delete(`/assets/${id}`)

      if (response.ok) {
        return response
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async showProjectAssets ({ id }) {
    try {
      const response = await EditorApi.get(`/assets/project/${id}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async listAllFolders ({ projectId }) {
    try {
      const queryParamsObj = { projectId }

      const response = await EditorApi.get(`/asset-folders?${queryParams(queryParamsObj)}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async showFolder ({ id }) {
    try {
      const response = await EditorApi.get(`/asset-folders/${id}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async createFolder (payload) {
    try {
      const response = await EditorApi.post('/asset-folders', payload)

      return response
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async editFolder ({ id, payload }) {
    try {
      const response = await EditorApi.put(`/asset-folders/${id}`, payload)

      if (response.ok) {
        return response.ok
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async deleteFolder ({ id }) {
    try {
      const response = await EditorApi.delete(`/asset-folders/${id}`)

      if (response.ok) {
        return response
      }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async uploadAsset (mimetype) {
    try {
      const response = await EditorApi.get(`/assets/upload?mimetype=${mimetype}`)
      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async signed (signedUrl, file) {
    try {
      const response = await fetch(signedUrl, {
        method: 'PUT',
        body: file,
      })

      return { ok: response.ok }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },
}

export default EditorV2Api
