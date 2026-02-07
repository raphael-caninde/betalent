import { proxy } from 'valtio'
import StorageKeys from '@/constants/storage-keys'

interface CurrentProjectState {
  slug: string
  id: string
}

const state = proxy<CurrentProjectState>({
  slug: localStorage.getItem(StorageKeys.CLICKMAX_DEFAULT_PROJECT_SLUG) || '-',
  id: localStorage.getItem(StorageKeys.CLICKMAX_DEFAULT_PROJECT_ID) || '-',
})

export const currentProjectActions = proxy({
  setProject: ({ slug, id }: { slug: string; id: string }) => {
    state.slug = slug
    state.id = id

    localStorage.setItem(StorageKeys.CLICKMAX_DEFAULT_PROJECT_SLUG, slug)
    localStorage.setItem(StorageKeys.CLICKMAX_DEFAULT_PROJECT_ID, id)
  },
  clearProject: () => {
    state.slug = '-'
    state.id = '-'

    localStorage.removeItem(StorageKeys.CLICKMAX_DEFAULT_PROJECT_SLUG)
    localStorage.removeItem(StorageKeys.CLICKMAX_DEFAULT_PROJECT_ID)
  },
})

export { state as currentProjectStore }
