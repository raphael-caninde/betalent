import { UserApi } from '@/api'
import { proxy } from 'valtio'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  isLoading: false,
  firstLoading: true,
  refetch: false,
  error: false,
  profile: null,
  access: null,
  loadingUpdateProfile: {
    loading: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
    success: false,
  },
  changeAvatar: {
    loading: false,
    error: false,
    success: false,
    data: null,
    progress: 0
  },
  remove: {
    loading: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
    success: false,
    data: null,
  },
  changePassword: {
    loading: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
    success: false,
  },
  edit: {
    edited: false,
    profile: false,
  }
})

export const userActions = {
  async getProfile () {
    state.error = false
    state.isLoading = true

    const data = await UserApi.getProfile()

    if (data.error) {
      state.error = true
    }

    state.profile = data.user
    state.access = data.access
    state.isLoading = false
    state.firstLoading = false

    return { isSuccess: true, profile: state.profile, access: state.access }
  },

  replaceProfile () {
    state.profile = null
  },

  async changeAvatarProgress (signedUrl, file) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()

      xhr.open('PUT', signedUrl, true)

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = (event.loaded / event.total) * 100
          state.changeAvatar.progress = progress.toFixed(2)
        }
      })

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          resolve('ok')
        } else {
          reject(new Error(`Erro no upload: ${xhr.status} - ${xhr.statusText}`))
        }
      })

      xhr.addEventListener('error', () => {
        reject(new Error('Erro de rede durante o upload.'))
      })

      xhr.send(file)
    })
  },

  async changeAvatar (userId, file) {
    state.changeAvatar.error = false
    state.changeAvatar.loading = true

    const signedUrlData = await UserApi.getChangeAvatarSignedUrl(userId, file.type)
    state.changeAvatar.data = signedUrlData.finalUrl

    const data = await this.changeAvatarProgress(signedUrlData.signedUrl, file)

    if (data.error) {
      state.changeAvatar.error = true
    }

    state.changeAvatar.loading = false
    state.changeAvatar.success = true
    state.changeAvatar.progress = 0

    return { ok: !data.error }
  },

  async updateProfile (userId, payload) {
    state.loadingUpdateProfile.loading = true
    state.loadingUpdateProfile.error = undefined
    state.loadingUpdateProfile.success = false
    state.refetch = false

    const data = await UserApi.changeProfile(userId, payload)
    state.profile = data.user
    state.loadingUpdateProfile.success = true
    state.refetch = true

    if (data.error) {
      state.loadingUpdateProfile.error = data
      state.loadingUpdateProfile.loading = false

      return { isSuccess: false, error: state.loadingUpdateProfile.error }
    }

    return { isSuccess: !data.error }
  },

  async changePassword (payload) {
    state.changePassword.error = undefined
    state.changePassword.loading = true

    const data = await UserApi.changePassword(payload)

    if (data.error) {
      state.changePassword.error = data
      state.changePassword.loading = false

      return { isSuccess: false, error: state.changePassword.error }
    }

    state.changePassword.loading = false
    state.changePassword.success = true

    return { success: state.changePassword.success, ok: !data.error }
  },

  setEdited: (status = true, payload) => {
    state.edit.edited = status

    if (payload) {
      state.edit.payload.active = payload.active
    }
  },
  setProfileEdited: (status = true, payload) => {
    state.edit.profile = status

    if (payload) {
      state.edit.payload.active = payload.active
    }
  },
  /**
 *
 * @param {{userId:string}} payload
 *
 */
  async delete (payload) {
    state.remove.success = false
    state.remove.loading = true
    state.changeAvatar.loading = true
    state.remove.error = undefined

    const response = await UserApi.removeAvatar(payload)

    if (response.error) {
      state.remove.error = response
      state.changeAvatar.loading = false

      return { isSuccess: false, error: state.remove.error }
    }

    if (response.ok) {
      state.changeAvatar.data = null
      this.getProfile()
      state.remove.success = true
      state.changeAvatar.loading = false
    }

    state.remove.loading = false

    return { isSuccess: state.remove.success }
  },
}

export { state as userStore }
