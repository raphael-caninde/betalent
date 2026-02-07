import * as Lists from '@/query'
import { proxy } from 'valtio'

const state = proxy({
  show: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    data: undefined,
  },
  listAll: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
    meta: {
      pages: null,
      itens: null
    }
  },
  pagination: {
    page: 1,
    perPage: 10,
  },
  listsFilters: {
    isLoading: false,
    data: [],
    firstLoading: true,
  },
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
  duplicate: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  edit: {
    isLoading: false,
    isSuccess: false,
    error: false,
    data: null,
  },
  remove: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  createMessage: {
    listId: '',
    listName: '',
  },
  filters: {
    graphicsColumns: ['list', 'hot', 'utm', 'spam', 'bounces', 'cold',],
  },

  refetch: false,
})

export const listsActions = {
  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await Lists.createList(payload)

    if (response.error) {
      state.create.error = response
      state.create.isLoading = false
      return { isSuccess: false, response, error: response.error.message }
    }

    state.create.data = response
    state.create.isLoading = false

    state.create.isSuccess = true
    return { isSuccess: state.create.isSuccess, response }
  },

  async show (payload) {
    state.show.isSuccess = false
    state.show.isLoading = true

    const response = await Lists.getListById(payload)

    state.show.isSuccess = true
    state.show.data = response

    state.show.isLoading = false
    state.show.firstLoading = false

    state.refetch = false

    return { isSuccess: state.show.isSuccess, response }
  },

  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await Lists.getLists(payload)

    state.listAll.isSuccess = true
    state.listAll.data = response.data
    state.listAll.meta.pages = response.meta.countPages
    state.listAll.meta.itens = response.countItens

    state.listAll.isLoading = false
    state.listAll.firstLoading = false

    state.refetch = false

    return { isSuccess: state.listAll.isSuccess, response }
  },

  setPagination (pagination) {
    state.pagination = { ...state.pagination, ...pagination }
    state.refetch = true
  },
  resetPagination () {
    listsActions.setPagination({ page: 1, perPage: 10 })
  },

  async getListsFilters () {
    state.listsFilters.isLoading = true

    const response = await Lists.getListAutocompletes()

    state.listsFilters.data = response
    state.listsFilters.isLoading = false
    state.listsFilters.firstLoading = false
  },

  async duplicate (payload) {
    state.duplicate.isSuccess = false
    state.duplicate.isLoading = true
    state.duplicate.error = undefined

    const response = await Lists.cloneList(payload)

    if (response.error) {
      state.duplicate.error = response
      state.duplicate.isLoading = false

      return { isSuccess: false, error: response.duplicate.error }
    }

    state.duplicate.isSuccess = true
    state.refetch = true

    state.duplicate.isLoading = false
    return { isSuccess: state.duplicate.isSuccess }
  },

  async edit ({ listId, editListBody }) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    const response = await Lists.editList(listId, editListBody)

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

  async delete (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await Lists.deleteListById(payload)

    if (response.error) {
      state.remove.error = response
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    state.remove.isSuccess = true
    state.refetch = true

    state.remove.isLoading = false
    return { isSuccess: state.remove.isSuccess }
  },

  resetShowList: () => {
    state.show.data = undefined
    state.show.isLoading = true
    state.show.firstLoading = true
  },

  setGraphicsColumns: (key, data) => {
    state.filters[key] = [...state.filters[key], data]
  },

  removeGraphicsColumns: (key, data) => {
    state.filters[key] = state.filters[key].filter(item => item !== data)
  },

  setCreateMessage: (listId, listName) => {
    state.createMessage.listId = listId
    state.createMessage.listName = listName
  }
}

export { state as listsStore }
