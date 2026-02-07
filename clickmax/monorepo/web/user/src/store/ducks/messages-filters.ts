import type { ListMessagesParams } from '@clickmax/hermes-sdk'
import { cloneDeep } from 'lodash'
import { proxy } from 'valtio'

interface State {
  filters: ListMessagesParams
}

const initialState: State = {
  filters: {
    page: 1,
    perPage: 10,
    service: 'broadcast',
    orderBy: undefined,
    mode: undefined,
    name: undefined,
    orderByMode: undefined,
    platform: undefined,
  },
}

const state = proxy(initialState)

export const messageFiltersActions = {
  set: <K extends keyof ListMessagesParams>(
    key: K,
    data: ListMessagesParams[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = [...state.filters[key], data] as unknown as ListMessagesParams[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setPagination: (page: number) => {
    state.filters.page = page
  },

  setPerPage: (perPage: number) => {
    state.filters.perPage = perPage
  },

  setSelected: <K extends keyof ListMessagesParams>(
    key: K,
    data: ListMessagesParams[K] extends (infer U)[] ? U : never,
  ) => {
    if (
      Array.isArray(state.filters[key]) &&
      !(state.filters[key] as string[]).includes(data as string)
    ) {
      state.filters[key] = [...state.filters[key], data] as unknown as ListMessagesParams[K]
    }
  },

  remove: <K extends keyof ListMessagesParams>(
    key: K,
    data: ListMessagesParams[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.filters[key])) {
      state.filters[key] = state.filters[key].filter(
        (item) => item !== data,
      ) as unknown as ListMessagesParams[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  resetSingleFilter: <K extends keyof ListMessagesParams>(key: K) => {
    state.filters[key] = cloneDeep(initialState.filters[key])
  },

  reset: () => {
    Object.assign(state, cloneDeep(initialState))
  },
}

export { state as messageFiltersStore }
