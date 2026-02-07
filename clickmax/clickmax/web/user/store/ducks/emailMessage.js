'use client'

import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'
import * as emailQuery from '@/query'
import { getHTMLContent, parseHTML } from '@/utils/dom-helpers'
import { findButtonsInDOM, findImagesInDOM } from '@/utils/email-builder-helpers'

const initialState = {
  name: undefined,
  messageBodyPartsItem: [
    {
      content: '',
      format: 'html',
      order: 1,
    }
  ],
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
    data: [],
  },
  listAllSenderSignatures: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
    meta: {
      pages: null,
      items: null
    }
  },
  edit: {
    isLoading: false,
    isSuccess: false,
    error: false,
    data: null,
  },
  editMessageBody: {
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
  removeSignature: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  refetch: false,
}

const state = proxy(initialState)

export const emailMessageActions = {
  setContentMessage: (data) => {
    state.messageBodyPartsItem[0] = { ...state.messageBodyPartsItem[0], ...data }
  },

  processContents: (bodyParts) => {
    return bodyParts.map((part) => {
      if (part.format !== 'html' || !part.content) return part

      let { content } = part

      const dom = parseHTML(content)

      findButtonsInDOM(dom).forEach(btn => (btn.href = btn.dataset.href ?? ''))
      findImagesInDOM(dom).forEach(img => (img.style.display = 'block'))

      content = getHTMLContent(dom)

      return { ...part, content }
    })
  },

  setName: (data) => {
    state.name = data
  },

  async create (createProductBody) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await emailQuery.createMessage(createProductBody)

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

    const response = await emailQuery.getMessageById(messageId)

    state.show.data = response

    state.show.firstLoading = false

    state.show.isLoading = false
  },

  async listAllSenderSignatures (payload) {
    state.listAllSenderSignatures.isLoading = true
    state.listAllSenderSignatures.isSuccess = false

    const response = await emailQuery.listSenderSignatures(payload)

    state.listAllSenderSignatures.isSuccess = true

    state.listAllSenderSignatures.data = response.data

    state.listAllSenderSignatures.meta.pages = response.meta.countPages
    state.listAllSenderSignatures.meta.items = response.meta.countItens

    state.listAllSenderSignatures.firstLoading = false
    state.listAllSenderSignatures.isLoading = false

    state.refetch = false

    return { isSuccess: state.listAllSenderSignatures.isSuccess }
  },

  async edit ({ messageId, upsertMessageContentSchema }) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    const response = await emailQuery.upsertMessageContents(messageId, upsertMessageContentSchema)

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

  async editMessageBody ({ messageId, editMessageSchema }) {
    state.editMessageBody.isSuccess = false
    state.editMessageBody.isLoading = true
    state.editMessageBody.error = undefined

    const response = await emailQuery.editMessage(messageId, editMessageSchema)

    if (response.error) {
      state.editMessageBody.error = response.error
      state.editMessageBody.isLoading = false

      return { isSuccess: false, error: state.editMessageBody.error }
    }

    state.editMessageBody.data = undefined
    state.editMessageBody.isSuccess = true
    state.editMessageBody.isLoading = false
    state.editMessageBody.edited = false

    return { isSuccess: state.editMessageBody.isSuccess, response }
  },

  async send ({ messageId, sendMessageBody }) {
    state.send.isSuccess = false
    state.send.isLoading = true
    state.send.error = undefined

    const response = await emailQuery.sendMessage(messageId, sendMessageBody)

    if (response.error) {
      state.send.error = response.error
      state.send.isLoading = false

      return { isSuccess: false, error: state.send.error }
    }

    state.send.data = undefined
    state.send.isSuccess = true
    state.send.isLoading = false
    state.send.edited = false

    return { isSuccess: state.send.isSuccess, response }
  },

  async removeSignature ({ signatureId }) {
    state.removeSignature.isSuccess = false
    state.removeSignature.isLoading = true
    state.removeSignature.error = undefined

    const response = await emailQuery.deleteSenderSignature(signatureId)

    if (response.error) {
      state.removeSignature.error = response.error
      state.removeSignature.isLoading = false

      return { isSuccess: false, error: state.removeSignature.error }
    }
    state.removeSignature.isSuccess = true
    state.refetch = true
    state.removeSignature.isLoading = false

    return { isSuccess: state.removeSignature.isSuccess, response }
  },

  reset: () => {
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },

  refetch: () => {
    state.refetch = true
    state.refetch = false
  },
}

export { state as emailMessageStore }
