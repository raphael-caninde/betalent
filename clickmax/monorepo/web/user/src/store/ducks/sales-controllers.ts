import type { GetDashboardMySales2xxDataItem } from '@clickmax/payments-sdk'
import { proxy } from 'valtio'

interface SalesControllersState {
  selectedSalesId: string[]
  selectController: boolean
  [key: string]: any
}

const state = proxy<SalesControllersState>({
  selectedSalesId: [],
  selectController: false,
})

export const salesControllersActions = proxy({
  set: (data: string) => {
    const currentFilter = state.selectedSalesId
    if (currentFilter.includes(data)) {
      return
    }
    state.selectedSalesId.push(data)
    state.selectController = true
  },

  setAll: (filter: string, data?: GetDashboardMySales2xxDataItem[]) => {
    if (!state[filter]) return

    if (!data) return
    for (const item of data) {
      if (!state[filter].includes(item.code)) {
        state[filter].push(item.code)
      }
    }

    state.selectController = true
  },

  replace: (filter: string, data: any) => {
    state[filter] = data
  },

  remove: (code: string) => {
    state.selectedSalesId = state.selectedSalesId.filter((item) => item !== code)
    state.selectController = state.selectedSalesId.length > 0
  },

  reset: () => {
    state.selectedSalesId = []
    state.selectController = false
    state.selectedKanbanSalesId = []
    state.selectedKanbanContainersId = []
  },

  resetKanban: () => {
    state.selectedKanbanSalesId = []
    state.selectedKanbanContainersId = []
  },
})

export { state as salesControllersStore }
