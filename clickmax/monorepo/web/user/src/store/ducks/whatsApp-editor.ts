import { cloneDeep } from 'lodash'
import { v4 as uuidv4 } from 'uuid'
import { proxy } from 'valtio'

interface BaseModel {
  content: string | null
  fileExtension: string | null
  format: string | null
  order: number | null
  delayTyping?: number
  delayMessage?: number
}

interface FileInfo {
  size?: number
  type: string
  name?: string
}

export interface MessageItem extends BaseModel {
  id: string
  fileInfo?: FileInfo
  fileName?: string
}

export interface ContentProps {
  referId: string
  content: Partial<MessageItem>
}

interface WhatsAppEditorState {
  name: string | undefined
  counter: number
  messageBodyPartsItem: MessageItem[]
  refetch?: boolean
}

const initialState: WhatsAppEditorState = {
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

function findIndexById(referId: string) {
  return state.messageBodyPartsItem.findIndex(({ id }) => referId === id)
}

export const whatsAppEditorActions = {
  create: (type: keyof typeof messageModels, content?: string, fileInfo?: FileInfo): void => {
    const isFile = type === 'file' && !!fileInfo
    const newItem: MessageItem = {
      ...messageModels[type],
      id: uuidv4(),
      content: content || '',
      fileInfo,
      ...(isFile && { fileExtension: fileInfo.type, fileName: fileInfo.name ?? '' }),
    }
    state.messageBodyPartsItem.push(newItem)
  },

  createAllData: (data: Omit<MessageItem, 'id'>[]): void => {
    const newData = data.map((item) => ({
      ...item,
      id: uuidv4(),
    }))
    state.messageBodyPartsItem = newData
  },

  reorder: (data: MessageItem[]): void => {
    state.messageBodyPartsItem = data
  },

  remove: (referId: string): void => {
    const index = findIndexById(referId)
    if (state.messageBodyPartsItem[index]?.format !== 'text') {
      // whatsAppMessageActions.crmDeleteUploads((state.messageBodyPartsItem[index].content).split('/uploads/')[1])
    }
    state.messageBodyPartsItem.splice(findIndexById(referId), 1)
  },

  setContentById: ({
    referId,
    content,
  }: {
    referId: string
    content: Partial<MessageItem>
  }): void => {
    const index = findIndexById(referId)
    state.messageBodyPartsItem[index] = {
      ...state.messageBodyPartsItem[index],
      ...(content as any),
    }
    state.counter = state.counter + 1
  },

  removeContent: (referId: string, keyToRemove: keyof MessageItem): void => {
    const index = findIndexById(referId)
    if (state.messageBodyPartsItem[index]) {
      delete state.messageBodyPartsItem[index][keyToRemove]
    }
  },

  duplicate: (referId: string): void => {
    const index = findIndexById(referId)
    const itemToDuplicate = cloneDeep(state.messageBodyPartsItem[index])
    itemToDuplicate!.id = uuidv4()
    state.messageBodyPartsItem.splice(index + 1, 0, itemToDuplicate!)
  },

  setItem: (data: string): { data: string | undefined } => {
    state.name = data
    return { data: state.name }
  },

  reset: (): void => {
    Object.assign(state, cloneDeep(initialState))
  },
  refetch: (): void => {
    state.refetch = true
    state.refetch = false
  },

  findIndexById,
}

export { state as WhatsAppEditorStore }
