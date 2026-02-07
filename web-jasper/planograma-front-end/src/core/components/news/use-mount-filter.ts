import { onMounted, type Ref, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

export function useMountFilter<T>(initialFilter: T) {
  const selectedFilters = ref({ ...initialFilter }) as Ref<T>

  const route = useRoute()
  const queries = route.query

  onMounted(() => {
    const queriesFormatted = useFormatQueries(queries) as T

    selectedFilters.value = {
      ...queriesFormatted
    }
  })

  return {
    selectedFilters
  }
}
