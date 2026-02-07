import * as whatsAppQuery from '@/query'
import { proxy } from 'valtio'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  name: '',
  create: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  show: {
    firstLoading: true,
    isLoading: false,
    data: undefined,
  },
  showMessageByID: {
    firstLoading: true,
    isLoading: false,
    data: undefined,
  },
  edit: {
    isLoading: false,
    isSuccess: false,
    error: false,
    data: null,
  },
  send: {
    isLoading: false,
    isSuccess: false,
    error: false,
    data: null,
  },
  showPhoneInstances: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    data: [],
  },
  showQrCodeInstance: {
    firstLoading: true,
    isLoading: false,
    data: undefined,
    error: undefined,
  },
  listInstances: {
    firstLoading: true,
    isLoading: false,
    data: undefined,
    error: undefined,
  },
  registerInstance: {
    firstLoading: true,
    isLoading: false,
    data: undefined,
    error: undefined,
  },
  uploadElement: {
    isLoading: false,
    error: false,
    isSuccess: false,
  },
  remove: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  isDraft: undefined,
  refetch: false,
})

export const whatsAppMessageActions = {
  async create (createProductBody) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await whatsAppQuery.createMessage(createProductBody)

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

  async show ({ messageId }) {
    state.show.isLoading = true
    state.show.data = undefined

    const response = await whatsAppQuery.getMessageById(messageId)

    state.show.data = response

    state.show.firstLoading = false

    state.show.isLoading = false
  },

  async edit ({ messageId, upsertMessageContentSchema }) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    const response = await whatsAppQuery.upsertMessageContents(messageId, upsertMessageContentSchema)

    if (response.error) {
      state.edit.error = response.error
      state.edit.isLoading = false

      return { isSuccess: false, error: state.edit.error }
    }

    state.edit.data = undefined
    state.edit.isSuccess = true
    state.edit.isLoading = false
    state.edit.edited = false

    return { isSuccess: state.edit.isSuccess, response }
  },

  async send ({ messageId, sendMessageBody }) {
    state.send.isSuccess = false
    state.send.isLoading = true
    state.send.error = undefined

    const response = await whatsAppQuery.sendMessage(messageId, sendMessageBody)

    if (response.error) {
      state.send.error = response.error
      state.send.isLoading = false

      return { isSuccess: false, error: state.send.error, message: response.message }
    }

    state.send.data = undefined
    state.send.isSuccess = true
    state.send.isLoading = false
    state.send.edited = false

    return { isSuccess: state.send.isSuccess, response }
  },

  async showPhoneInstances () {
    state.showPhoneInstances.isSuccess = false
    state.showPhoneInstances.isLoading = true

    const response = await whatsAppQuery.getAllocatedWhatsAppInstances()

    if (response.error) {
      state.edit.error = response.error
      state.edit.isLoading = false

      return { isSuccess: false, error: state.edit.error }
    }

    state.showPhoneInstances.isSuccess = true
    state.showPhoneInstances.data = response

    state.showPhoneInstances.isLoading = false
    state.showPhoneInstances.firstLoading = false

    state.refetch = false

    return { isSuccess: state.showPhoneInstances.isSuccess, response }
  },

  async showQrCodeInstance (data) {
    state.showQrCodeInstance.isLoading = true
    state.showQrCodeInstance.data = undefined

    const response = await whatsAppQuery.getWhatsAppInstanceQrCode(data)

    if (response.error) {
      state.showQrCodeInstance.error = response.error
      state.showQrCodeInstance.isLoading = false

      return { isSuccess: false, error: state.showQrCodeInstance.error, message: response.message }
    }

    state.showQrCodeInstance.data = response

    state.showQrCodeInstance.firstLoading = false
    state.showQrCodeInstance.isLoading = false

    return { isSuccess: state.showQrCodeInstance.isSuccess, response }
  },

  async listInstances () {
    state.listInstances.isLoading = true
    state.listInstances.isSuccess = false
    state.listInstances.data = undefined

    const response = await whatsAppQuery.listPrivateWhatsAppInstance()

    if (response.error) {
      state.listInstances.error = response.error
      state.listInstances.isLoading = false

      return { isSuccess: false, error: state.listInstances.error }
    }

    state.listInstances.isSuccess = true
    state.listInstances.data = response

    state.listInstances.firstLoading = false
    state.listInstances.isLoading = false

    return { isSuccess: true, response }
  },

  async registerInstance (data) {
    state.registerInstance.isLoading = true
    state.registerInstance.data = undefined

    const response = await whatsAppQuery.editMessage(data.messageId, { whatsappInstanceAllocationId: data.changeWhatsAppInstanceAllocationIdBody })

    if (response.error) {
      state.registerInstance.error = response.error
      state.registerInstance.isLoading = false

      return { isSuccess: false, error: state.registerInstance.error }
    }
    state.registerInstance.data = response

    state.registerInstance.firstLoading = false
    state.registerInstance.isLoading = false
    state.registerInstance.isSuccess = true

    return { isSuccess: state.registerInstance.isSuccess, response }
  },

  async changeUploadsProgress (url, file) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()

      xhr.open('PUT', url, true)

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = (event.loaded / event.total) * 100
          state.uploadElement.progress = progress.toFixed(2)
        }
      })

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          resolve('ok')
        } else {
          reject(
            new Error(`Erro no upload: ${xhr.status} - ${xhr.statusText}`)
          )
        }
      })

      xhr.addEventListener('error', () => {
        reject(new Error('Erro de rede durante o upload.'))
      })

      xhr.send(file)
    })
  },

  async crmUploads (file) {
    state.uploadElement.error = false
    state.refetch = false

    const signedUrlData = await whatsAppQuery.generateCrmUploadUrl({ mimetype: file.type })

    const response = await fetch(signedUrlData.urlToUpload, {
      method: 'PUT',
      body: file,
    })

    const fileInfo = {
      url: signedUrlData.url,
      size: file.size,
      type: file.type,
      name: file.name,
    }

    if (response.error) {
      state.uploadElement.error = response.error
      state.uploadElement.isLoading = false

      return { isSuccess: false, error: state.uploadElement.error }
    }

    state.uploadElement.isSuccess = true
    state.refetch = true
    state.uploadElement.isLoading = false

    return { isSuccess: true, fileInfo }
  },

  async crmDeleteUploads (fileName) {
    state.remove.isLoading = true
    state.remove.isSuccess = false
    state.remove.error = undefined

    const response = await whatsAppQuery.deleteCrmUploads(fileName)

    if (response.error) {
      state.remove.error = response.error
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    state.remove.isSuccess = true
    state.remove.isLoading = false

    return { isSuccess: true }
  },

  setItem: (data) => {
    state.name = data
  },

  setDraft (data) {
    state.isDraft = data
  }
}

export { state as whatsAppMessageStore }
