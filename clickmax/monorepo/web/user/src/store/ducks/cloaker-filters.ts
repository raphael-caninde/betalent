import { merge } from 'lodash'
import { proxy } from 'valtio'

type Filters = typeof state.cloakerFiltersList.filters

interface CloakersFiltersState {
  cloaker: {
    create: {
      creating: boolean
      isLoading: boolean
      isSuccess: boolean
      error: undefined
      payload: {
        active: boolean
      }
    }
  }
  cloakerFiltersList: {
    filters: {
      page: number
      perPage: number
      selectedOrder: {
        name: string
        created_at: string
      }
      column: string[]
      order: string[]
      status: string[]
      selectedFilters: string[]
      refetch: boolean
    }
  }
  cloakerFilters: {
    blockedCountries: string[]
    blockedOS: string[]
    blockedIPs: string[]
    blockedBrowsers: string[]
    blockedPlatforms: string[]
  }
  cloakerTraffics: {
    ordersTraffics: {
      type: string
      order: string
    }
    currentTab: string
  }
  createCloaker: {
    incompleteSteps: string[]
    step: {
      campaign: {
        name: string | null
        domainId: string | null
        domainName: string | undefined
        route: string | null
        status: string
      }
      neutralPage: {
        neutralPageType: 'page' | 'url'
        neutralPageUrl: string | undefined
        neutralPageId: string | undefined
        clicks: boolean
        options: {
          clicksToForceNeutralPageUpTo: number
        }
      }
      advertisingPage: {
        adPageType: 'page' | 'url'
        adPageId: string | undefined
        adPageUrl: string | undefined
        options: {
          blockWithoutUTM: boolean
          disableBackButton: boolean | 'url'
          disableBackButtonOriginal: boolean | 'url'
          disableRightClick: false
          fixDestinationLinkForRepeatedHits: boolean
          replaceBackButtonUrl: null
        }
      }
    }
  }
  cloakerPages: {
    adPageType: string
    adPageUrl: string
    adPageId: string | number | (string | number)[]
    neutralPageType: string
    neutralPageUrl: string
    neutralPageId: string
    clicks: boolean
    numberClicks: 0
  }
  cloakerSteps: {
    step: string
    stepsList: {
      campaign: {
        status: string
      }
      neutralPage: {
        status: string
      }
      advertisingPage: {
        status: string
      }
      filters: {
        status: string
      }
    }
  }
  cloakerSettings: {
    name: string
    domainId: string
    route: string
    active: boolean
    clicks: boolean
    neutralPageType: string
    neutralPageUrl: string
    neutralPageId: string
    numberClicks: number
    adPageUrl: string
    adPageId: string
    status: boolean
    options: {
      clicksToForceNeutralPageUpTo?: number
      replaceBackButtonUrl?: string
      fixDestinationLinkForRepeatedHits?: boolean
      blockWithoutUTM?: boolean
      disableBackButtonOriginal?: boolean | string | number
      disableRightClick?: boolean
    }
    adPageType: string
  }
  cloakerOptions: {
    blockWithoutUTM: boolean
    disableBackButton: boolean | 'url'
    disableRightClick: boolean
    fixDestinationLinkForRepeatedHits: boolean
    replaceBackButtonUrl: null | string
  }
}

const state = proxy<CloakersFiltersState>({
  cloaker: {
    create: {
      creating: false,
      isLoading: false,
      isSuccess: false,
      error: undefined,
      payload: { active: false },
    },
  },
  cloakerFiltersList: {
    filters: {
      page: 1,
      perPage: 10,
      selectedOrder: { name: '', created_at: '' },
      column: [],
      order: [],
      status: [],
      selectedFilters: [],
      refetch: false,
    },
  },
  cloakerFilters: {
    blockedCountries: [],
    blockedOS: [],
    blockedIPs: [],
    blockedBrowsers: [],
    blockedPlatforms: [],
  },
  cloakerTraffics: {
    ordersTraffics: { type: 'default', order: 'default' },
    currentTab: 'all',
  },
  createCloaker: {
    incompleteSteps: ['campaign', 'neutralPage', 'advertisingPage'],
    step: {
      campaign: {
        name: null,
        domainId: null,
        domainName: undefined,
        route: null,
        status: 'default',
      },
      neutralPage: {
        neutralPageType: 'page',
        neutralPageUrl: undefined,
        neutralPageId: undefined,
        clicks: false,
        options: {
          clicksToForceNeutralPageUpTo: 50,
        },
      },
      advertisingPage: {
        adPageType: 'page',
        adPageId: undefined,
        adPageUrl: undefined,
        options: {
          blockWithoutUTM: false,
          disableBackButton: false,
          disableBackButtonOriginal: false,
          disableRightClick: false,
          fixDestinationLinkForRepeatedHits: false,
          replaceBackButtonUrl: null,
        },
      },
    },
  },
  cloakerPages: {
    adPageType: '',
    adPageUrl: '',
    adPageId: [],
    neutralPageType: '',
    neutralPageUrl: '',
    neutralPageId: '[]',
    clicks: false,
    numberClicks: 0,
  },
  cloakerSteps: {
    step: 'campaign',
    stepsList: {
      campaign: {
        status: 'active',
      },
      neutralPage: {
        status: 'default',
      },
      advertisingPage: {
        status: 'default',
      },
      filters: {
        status: 'default',
      },
    },
  },
  cloakerSettings: {
    name: '',
    domainId: '',
    route: '',
    active: false,
    clicks: false,
    neutralPageType: '',
    neutralPageUrl: '',
    neutralPageId: '',
    numberClicks: 0,
    adPageUrl: '',
    adPageId: '',
    status: false,
    options: {
      clicksToForceNeutralPageUpTo: 0,
      replaceBackButtonUrl: undefined,
      fixDestinationLinkForRepeatedHits: false,
      blockWithoutUTM: false,
      disableBackButtonOriginal: false,
      disableRightClick: false,
    },
    adPageType: '',
  },
  cloakerOptions: {
    blockWithoutUTM: false,
    disableBackButton: false,
    disableRightClick: false,
    fixDestinationLinkForRepeatedHits: false,
    replaceBackButtonUrl: null,
  },
})

// const setStepsStatus = (currentStep) => {
//   let isDefinedActive = false
//
//   for (const step in state.cloakerSteps.stepsList) {
//     if (step === currentStep) {
//       state.cloakerSteps.stepsList[step].status = 'active'
//       isDefinedActive = true
//       continue
//     }
//     if (!isDefinedActive) {
//       state.cloakerSteps.stepsList[step].status = 'previous'
//       continue
//     }
//     state.cloakerSteps.stepsList[step].status = 'default'
//   }
// }

export const cloakerFiltersActions = {
  set: <K extends keyof Filters>(key: K, data: Filters[K] extends (infer U)[] ? U : boolean) => {
    if (key === 'refetch') {
      state.cloakerFiltersList.filters[key] = data as Filters[K]
      return
    }
    if (Array.isArray(state.cloakerFiltersList.filters[key])) {
      state.cloakerFiltersList.filters[key] = [
        ...state.cloakerFiltersList.filters[key],
        data,
      ] as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setPagination: (page: number) => {
    state.cloakerFiltersList.filters.page = page
  },

  setPerPage: (perPage: number) => {
    state.cloakerFiltersList.filters.perPage = perPage
  },

  setSelected: <K extends keyof Filters>(
    key: K,
    data: Filters[K] extends (infer U)[] ? U : never,
  ) => {
    if (Array.isArray(state.cloakerFiltersList.filters[key])) {
      state.cloakerFiltersList.filters[key] = state.cloakerFiltersList.filters[key].filter(
        (item) => item === data,
      ) as Filters[K]
    }
  },

  remove: <K extends keyof Filters>(key: K, data: Filters[K] extends (infer U)[] ? U : never) => {
    if (Array.isArray(state.cloakerFiltersList.filters[key])) {
      state.cloakerFiltersList.filters[key] = state.cloakerFiltersList.filters[key].filter(
        (item) => item !== data,
      ) as Filters[K]
    } else {
      throw new Error(`Key ${String(key)} is not an array.`)
    }
  },

  setOrder: (columnItem: string, orderItem: string) => {
    const index = state.cloakerFiltersList.filters.column.indexOf(columnItem)

    state.cloakerFiltersList.filters.selectedOrder[
      columnItem as keyof typeof state.cloakerFiltersList.filters.selectedOrder
    ] = orderItem

    if (index !== -1) {
      state.cloakerFiltersList.filters.column.splice(index, 1)
      state.cloakerFiltersList.filters.order.splice(index, 1)
    }

    state.cloakerFiltersList.filters.column.push(columnItem)
    state.cloakerFiltersList.filters.order.push(orderItem)
  },

  removeOrder: (columnItem: string) => {
    const index = state.cloakerFiltersList.filters.column.indexOf(columnItem)

    if (index !== -1) {
      state.cloakerFiltersList.filters.selectedOrder[
        columnItem as keyof typeof state.cloakerFiltersList.filters.selectedOrder
      ] = ''
      state.cloakerFiltersList.filters.column.splice(index, 1)
      state.cloakerFiltersList.filters.order.splice(index, 1)
    }
  },

  resetSingleFilter: <K extends keyof Filters>(key: K) => {
    const resetObj = state.cloakerFiltersList.filters[key]
    state.cloakerFiltersList.filters[key] = resetObj
  },

  reset: () => {
    const resetObj = state.cloakerFiltersList
    for (const key of Object.keys(resetObj) as (keyof typeof resetObj)[]) {
      ;(state.cloakerFiltersList as any)[key] = resetObj[key]
    }
  },

  setOrderTraffics: (status = 'default') => {
    state.cloakerTraffics.ordersTraffics.type = status
    if (state.cloakerTraffics.ordersTraffics.order === 'default') {
      state.cloakerTraffics.ordersTraffics.order = 'asc'
    } else if (state.cloakerTraffics.ordersTraffics.order === 'asc') {
      state.cloakerTraffics.ordersTraffics.order = 'desc'
    } else {
      state.cloakerTraffics.ordersTraffics.order = 'default'
    }
  },

  setCurrent: (current: string) => {
    state.cloakerTraffics.currentTab = current
  },

  setCreateCloaker: (isStep: keyof typeof state.createCloaker.step, data: Record<string, any>) => {
    const mergedState = merge(state.createCloaker.step[isStep], data)

    Object.assign(state.createCloaker.step[isStep], mergedState)
  },

  setCloakerFilters: (filter: string, data: any) => {
    const currentFilter = state[filter as keyof typeof state]

    if (Array.isArray(currentFilter) && currentFilter.includes(data)) {
      return
    }
  },
  setCreating: (status = true, payload: { active: boolean } | undefined = undefined) => {
    state.cloaker.create.creating = status

    if (payload) {
      state.cloaker.create.payload.active = payload.active
    }
  },

  setCloakerPages: (data: Partial<typeof state.cloakerPages>) => {
    const mergedState = merge(state.cloakerPages, data)
    Object.assign(state.cloakerPages, mergedState)
  },

  setCloakerSetting: (data: Partial<typeof state.cloakerSettings>) => {
    const mergedState = merge(state.cloakerSettings, data)
    Object.assign(state.cloakerSettings, mergedState)
  },

  setCloakerOptions: (data: Partial<typeof state.cloakerOptions>) => {
    const mergedState = merge(state.cloakerOptions, data)
    Object.assign(state.cloakerOptions, mergedState)
  },
}

export { state as cloakerFiltersStore }
