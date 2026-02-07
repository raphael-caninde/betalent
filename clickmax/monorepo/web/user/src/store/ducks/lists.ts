import { proxy } from 'valtio'

type Filters = typeof state.filters

interface ListsState {
  createMessage: {
    listId: string
    listName: string
  }
  filters: {
    graphicsColumns: string[]
    page: number
    perPage: number
  }
}

const state = proxy<ListsState>({
  createMessage: {
    listId: '',
    listName: '',
  },
  filters: {
    graphicsColumns: ['list', 'hot', 'utm', 'spam', 'bounces', 'cold'],
    page: 1,
    perPage: 10,
  },
})

export const listsActions = proxy({
  setPagination: <K extends keyof Filters>(key: K, data: Filters[K]) => {
    state.filters[key] = data
  },
  setCreateMessage: (listId: string, listName: string) => {
    state.createMessage.listId = listId
    state.createMessage.listName = listName
  },
  setGraphicsColumns: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = [...state.filters[key], data] as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  removeGraphicsColumns: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = state.filters[key].filter((item) => item !== data) as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },
})

export { state as listsStore }
