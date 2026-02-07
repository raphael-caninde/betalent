import { debounce } from 'lodash'
import { reactive, ref, watch } from 'vue'

import { resultsPerPage } from '@/core/infra/helpers/results-per-page'

export default function useTableSettings() {
  const isVisible = ref(false)

  const resultsPerPageFormatted = resultsPerPage.formatted
  const pagination = reactive({
    page: 1,
    perPage: resultsPerPageFormatted[0].value
  })

  const sort = reactive<{ orderBy: string; orderDirection: '' | 'asc' | 'desc' }>({
    orderBy: '',
    orderDirection: ''
  })

  const search = ref('')
  const debouncedSearch = ref('')
  const debouncedUpdateSearch = debounce(() => {
    debouncedSearch.value = search.value
  }, 700)

  watch(
    () => pagination.perPage,
    () => {
      pagination.page = 1
      rowIndex.value = 0
    }
  )

  watch(search, () => {
    debouncedUpdateSearch()
  })

  const rowIndex = ref(0)

  return { pagination, sort, search, debouncedSearch, isVisible, rowIndex, resultsPerPageFormatted }
}
