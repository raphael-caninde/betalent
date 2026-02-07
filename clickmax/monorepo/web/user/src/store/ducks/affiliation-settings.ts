import { proxy } from 'valtio'

interface AffiliationSettingsState {
  selected: {
    funnels: string[]
    cloakers: string[]
    pages: string[]
    assets: string[]
    flows: string[]
  }
}

const state = proxy<AffiliationSettingsState>({
  selected: {
    funnels: [],
    cloakers: [],
    pages: [],
    assets: [],
    flows: [],
  },
})

export const affiliationSettingsActions = proxy({
  addSelected: (key: keyof AffiliationSettingsState['selected'], id: string) => {
    if (!state.selected[key].includes(id)) {
      state.selected[key].push(id)
    }
  },

  removeSelected: (key: keyof AffiliationSettingsState['selected'], id: string) => {
    const index = state.selected[key].indexOf(id)
    if (index !== -1) {
      state.selected[key].splice(index, 1)
    }
  },

  addManySelected: (key: keyof AffiliationSettingsState['selected'], ids: string[]) => {
    state.selected[key] = [...ids]
  },

  clearSelected: (key: keyof AffiliationSettingsState['selected']) => {
    state.selected[key].length = 0
  },

  resetSelected: () => {
    for (const key of Object.keys(state.selected)) {
      state.selected[key as keyof AffiliationSettingsState['selected']] = []
    }
  },
})

export { state as affiliationSettingsStore }
