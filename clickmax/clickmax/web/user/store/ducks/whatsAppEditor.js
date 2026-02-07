import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'
import { v4 as uuidv4 } from 'uuid'
import { whatsAppMessageActions } from './whatsAppMessage'

const initialState = {
  name: undefined,
  counter: 0,
  messageBodyPartsItem: [],
}

const state = proxy(initialState)

const baseModel = {
  content: null,
  fileExtension: null,
  format: null,
  order: null,
  delayTyping: 1,
}

const messageModels = {
  text: {
    ...baseModel,
    format: 'text',
  },
  video: {
    ...baseModel,
    format: 'video',
  },
  image: {
    ...baseModel,
    format: 'image',
  },
  file: {
    ...baseModel,
    format: 'file',
  },
  audio: {
    ...baseModel,
    format: 'audio',
  },
}

function findIndexById (refferId) {
  return state.messageBodyPartsItem.findIndex(({ id }) => refferId === id)
}

export const whatsAppEditorActions = {
  create: (type, content, fileInfo) => {
    const isFile = type === 'file' && !!fileInfo
    const newItem = {
      ...messageModels[type],
      id: uuidv4(),
      content: content || '',
      fileInfo,
      ...(isFile && { fileExtension: fileInfo.type, fileName: fileInfo.name ?? '' })
    }
    state.messageBodyPartsItem.push(newItem)
  },

  createAllData: (data) => {
    const newData = data.map(item => ({
      ...item,
      id: uuidv4(),
    }))
    state.messageBodyPartsItem = newData
  },

  reorder: (data) => {
    state.messageBodyPartsItem = data
  },

  remove: (refferId) => {
    const index = findIndexById(refferId)
    if (state.messageBodyPartsItem[index].format !== 'text') {
      whatsAppMessageActions.crmDeleteUploads((state.messageBodyPartsItem[index].content).split('/uploads/')[1])
    }
    state.messageBodyPartsItem.splice(findIndexById(refferId), 1)
  },

  setContentById: (refferId, data) => {
    const index = findIndexById(refferId)
    state.messageBodyPartsItem[index] = { ...state.messageBodyPartsItem[index], ...data }
    state.counter = state.counter + 1
  },

  removeContent: (refferId, keyToRemove) => {
    const index = findIndexById(refferId)
    if (state.messageBodyPartsItem[index]) {
      delete state.messageBodyPartsItem[index][keyToRemove]
    }
  },

  duplicate: (refferId) => {
    const index = findIndexById(refferId)
    const itemToDuplicate = cloneDeep(state.messageBodyPartsItem[index])
    itemToDuplicate.id = uuidv4()
    state.messageBodyPartsItem.splice(index + 1, 0, itemToDuplicate)
  },

  setItem: (data) => {
    state.name = data
    return { data: state.name }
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

  findIndexById
}

export { state as whatsAppEditorStore }
