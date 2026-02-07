import type { ListLeads2xxDataItem, ListLeadsWithKanbanGroupedByTags2xx } from '@clickmax/crm-sdk'
import { proxy } from 'valtio'
import type { KanbanContainer } from '@/components/molecules/kanban/container'
import type { KanbanLead } from '@/components/organisms/leads/overview/kanban-view'

interface LeadsControllersState {
  selectedLeadsId: string[]
  selectController: boolean
  selectedKanbanLeadsId: { kanbanId: string; id: string }[]
  selectedKanbanContainersId: { containerId: string; status: boolean }[]

  selectedBatchAllLeads: boolean
  allowBatchSelectAllLeads: boolean

  [key: string]: any
}

const state = proxy<LeadsControllersState>({
  selectedLeadsId: [],
  selectedBatchAllLeads: false,
  allowBatchSelectAllLeads: false,
  selectController: false,
  selectedKanbanLeadsId: [],
  selectedKanbanContainersId: [],
})

function replaceKanbanStatus(containerId: string, status: boolean) {
  const selectedContainerIndex = state.selectedKanbanContainersId.findIndex(
    (c) => c.containerId === containerId,
  )

  if (selectedContainerIndex !== -1) {
    const updatedContainers = [...state.selectedKanbanContainersId]

    updatedContainers.splice(selectedContainerIndex, 1, {
      ...updatedContainers[selectedContainerIndex],
      status,
      containerId: updatedContainers[selectedContainerIndex]?.containerId ?? '',
    })

    state.selectedKanbanContainersId = updatedContainers
  } else {
    state.selectedKanbanContainersId.push({ containerId, status })
  }
}

export const leadsControllersActions = proxy({
  set: (data: string) => {
    const currentFilter = state.selectedLeadsId
    if (currentFilter.includes(data)) {
      return
    }
    state.selectedLeadsId.push(data)
    state.selectController = true
    state.allowBatchSelectAllLeads = false
  },

  setOnly: (id: string) => {
    state.selectedLeadsId = [id]
    state.selectController = true
    state.allowBatchSelectAllLeads = false
  },

  setAll: (filter: string, data?: ListLeads2xxDataItem[]) => {
    if (!state[filter]) return

    if (!data) return
    for (const item of data) {
      if (!state[filter].includes(item.id)) {
        state[filter].push(item.id)
      }
    }

    state.selectController = true
    state.allowBatchSelectAllLeads = true
  },

  setKanban: (
    item: {
      kanbanId: string
      id: string
    },
    container: {
      containerId: string
      status: boolean
    },
  ) => {
    const currentFilterItem = state.selectedKanbanLeadsId
    const currentFilterContainer = state.selectedKanbanContainersId

    const itemExists = currentFilterItem.some((i) => i.kanbanId === item.kanbanId)
    const containerExists = currentFilterContainer.some(
      (c) => c.containerId === container.containerId,
    )

    if (!itemExists) {
      currentFilterItem.push(item)
    }

    if (!containerExists) {
      currentFilterContainer.push(container)
    }
  },

  checkKanbanController: (listKanban?: ListLeadsWithKanbanGroupedByTags2xx) => {
    const kanbanData = listKanban?.data
    const newSelectedKanbanLeadsId = state.selectedKanbanLeadsId
    const newSelectedKanbanContainersId = state.selectedKanbanContainersId

    const selectedContainerIds = newSelectedKanbanContainersId.map((c) => c.containerId)

    if (!kanbanData) return

    for (const container of kanbanData) {
      const hasSelectedItems = container.leads.some((lead) =>
        newSelectedKanbanLeadsId.some(
          (selectedLead) => selectedLead.kanbanId === (lead as any).kanbanId,
        ),
      )

      const containerExists = selectedContainerIds.includes((container as any).kanbanId)

      if (hasSelectedItems && !containerExists) {
        newSelectedKanbanContainersId.push({
          containerId: (container as any).kanbanId,
          status: false,
        })
      } else if (!hasSelectedItems && containerExists) {
        const index = newSelectedKanbanContainersId.findIndex(
          (c) => c.containerId === (container as any).kanbanId,
        )
        if (index !== -1) newSelectedKanbanContainersId.splice(index, 1)
      }
    }

    state.selectedKanbanLeadsId = []
    state.selectedKanbanContainersId = []
  },

  removeKanban: (data: { kanbanId?: string; id?: string }, containerId: string) => {
    state.selectedKanbanLeadsId = state.selectedKanbanLeadsId.filter(
      (item) => item.kanbanId !== data.kanbanId || item.id !== data.id,
    )

    replaceKanbanStatus(containerId, false)
  },

  clearContainer: (data: KanbanLead[]) => {
    const newSelectedKanbanLeadsId = state.selectedKanbanLeadsId.filter(
      (item) => !data.some((d) => d.kanbanId === item.kanbanId),
    )
    state.selectedKanbanLeadsId = newSelectedKanbanLeadsId
  },

  setAllKanban: (listKanban: KanbanContainer[], containerId: string) => {
    const kanbanIds = []
    const containerIndex = listKanban?.findIndex((c) => c.kanbanId === containerId)

    if (containerIndex !== -1 && listKanban[containerIndex]) {
      for (const lead of listKanban[containerIndex].leads || []) {
        const alreadyExists = state.selectedKanbanLeadsId.some(
          (selectedLead) => selectedLead.kanbanId === lead.kanbanId,
        )

        if (!alreadyExists) {
          kanbanIds.push({ kanbanId: lead.kanbanId, id: lead.id })
        }
      }
    }

    if (kanbanIds.length > 0) {
      state.selectedKanbanLeadsId = [...state.selectedKanbanLeadsId, ...kanbanIds]
    }

    replaceKanbanStatus(containerId, true)
  },

  replace: (filter: string, data: any) => {
    state[filter] = data
  },

  remove: (id: string) => {
    state.selectedLeadsId = state.selectedLeadsId.filter((item) => item !== id)
    state.selectController = state.selectedLeadsId.length > 0
    state.allowBatchSelectAllLeads = false
  },

  reset: () => {
    state.selectedLeadsId = []
    state.selectedBatchAllLeads = false
    state.allowBatchSelectAllLeads = false
    state.selectController = false
    state.selectedKanbanLeadsId = []
    state.selectedKanbanContainersId = []
  },

  resetKanban: () => {
    state.selectedKanbanLeadsId = []
    state.selectedKanbanContainersId = []
  },
})

export { state as leadsControllersStore }
