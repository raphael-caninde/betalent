<script setup lang="ts">
import { FlChat } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { CommentsSelectedOptions } from '../../model/models/planogram-comment'
import MainCommentsFilter from '../comments-planogram/components/comments-filter.vue'
import CommentsPlanogramTable from '../comments-planogram/components/comments-planogram-table.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const { planogramIds, storeIds } = useFormatQueries(queries) as CommentsSelectedOptions

  if (!planogramIds || !storeIds) return

  return planogramIds?.length > 0 || storeIds?.length > 0
})
</script>
<template>
  <div class="over-x-hidden">
    <TopSection
      title="Gestão de Planogramas"
      subtitle="Comentários sobre Planogramas"
      :filter="MainCommentsFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Sem comentários"
      subtitle="Você ainda não recebeu comentários sobre os planogramas."
      :icon="FlChat"
    />

    <CommentsPlanogramTable v-else />
  </div>
</template>

<style scoped>
.filter-enter-active,
.filter-leave-active {
  transition: all 500ms ease;
}
.filter-enter-from,
.filter-leave-to {
  transform: translateX(100%);
}
</style>
