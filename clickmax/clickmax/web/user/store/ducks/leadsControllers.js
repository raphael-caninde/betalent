import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'

const initialState = {
  selectedLeadsId: [],
  selectController: false,
  selectedKanbanLeadsId: [],
  selectedKanbanContainersId: [],
}

const state = proxy(initialState)

function replaceKanbanStatus (containerId, status) {
  const selectedContainerIndex = state.selectedKanbanContainersId.findIndex(c => c.containerId === containerId)

  if (selectedContainerIndex !== -1) {
    const updatedContainers = [...state.selectedKanbanContainersId]

    updatedContainers.splice(selectedContainerIndex, 1, {
      ...updatedContainers[selectedContainerIndex],
      status
    })

    state.selectedKanbanContainersId = updatedContainers
  } else {
    state.selectedKanbanContainersId.push({ containerId, status })
  }
}

export const leadsControllersActions = {
  set: (data) => {
    const currentFilter = state.selectedLeadsId
    if (currentFilter.includes(data)) {
      return
    }
    state.selectedLeadsId.push(data)
    state.selectController = 'indeterminate'
  },

  setAll: (filter, data) => {
    data.forEach((item) => {
      if (!state[filter].includes(item.id)) {
        state[filter].push(item.id)
      }
    })

    state.selectController = true
  },

  setKanban: (item, container) => {
    const currentFilterItem = state.selectedKanbanLeadsId
    const currentFilterContainer = state.selectedKanbanContainersId

    const itemExists = currentFilterItem.some(i => i.kanbanId === item.kanbanId)
    const containerExists = currentFilterContainer.some(c => c.containerId === container.containerId)

    if (!itemExists) {
      currentFilterItem.push(item)
    }

    if (!containerExists) {
      currentFilterContainer.push(container)
    }
  },

  checkKanbanController: (listKanban) => {
    const kanbanData = listKanban.data
    const newSelectedKanbanLeadsId = state.selectedKanbanLeadsId
    const newSelectedKanbanContainersId = state.selectedKanbanContainersId

    const selectedContainerIds = newSelectedKanbanContainersId.map(c => c.containerId)

    kanbanData.forEach((container) => {
      const hasSelectedItems = container.leads.some(lead =>
        newSelectedKanbanLeadsId.some(selectedLead => selectedLead.kanbanId === lead.kanbanId)
      )

      const containerExists = selectedContainerIds.includes(container.kanbanId)

      if (hasSelectedItems && !containerExists) {
        newSelectedKanbanContainersId.push({ containerId: container.kanbanId, status: 'indeterminate' })
      } else if (!hasSelectedItems && containerExists) {
        newSelectedKanbanContainersId.splice(newSelectedKanbanContainersId.findIndex(c => c.containerId === container.kanbanId), 1)
      }
    })
    state.selectedKanbanLeadsId = newSelectedKanbanLeadsId
    state.selectedKanbanContainersId = newSelectedKanbanContainersId
  },

  removeKanban: (data, containerId) => {
    state.selectedKanbanLeadsId = state.selectedKanbanLeadsId.filter(item => item.kanbanId !== data.kanbanId || item.id !== data.id)

    replaceKanbanStatus(containerId, 'indeterminate')
  },

  clearContainer: (data) => {
    const newSelectedKanbanLeadsId = state.selectedKanbanLeadsId.filter(item =>
      !data.some(d => d.kanbanId === item.kanbanId)
    )
    state.selectedKanbanLeadsId = newSelectedKanbanLeadsId
  },

  setAllKanban: (listKanban, containerId) => {
    const kanbanIds = []
    const containerIndex = listKanban.data.findIndex(c => c.kanbanId === containerId)

    listKanban.data[containerIndex].leads.forEach((lead) => {
      if (!state.selectedKanbanLeadsId.some(selectedLead => selectedLead.kanbanId === lead.kanbanId)) {
        kanbanIds.push({ kanbanId: lead.kanbanId, id: lead.id })
      }
    })

    state.selectedKanbanLeadsId = [...state.selectedKanbanLeadsId, ...kanbanIds]

    replaceKanbanStatus(containerId, true)
  },

  replace: (filter, data) => {
    state[filter] = data
  },

  remove: (data) => {
    state.selectedLeadsId = state.selectedLeadsId.filter(item => item !== data)
    state.selectController = state.selectedLeadsId.length > 0 ? 'indeterminate' : false
  },

  reset: () => {
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },

  resetKanban: () => {
    state.selectedKanbanLeadsId = []
    state.selectedKanbanContainersId = []
  },
}

export { state as leadsControllersStore }
