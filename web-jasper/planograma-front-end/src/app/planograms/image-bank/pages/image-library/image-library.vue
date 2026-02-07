<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useImageBankStore } from '@/core/stores/image-bank-store'

import type { ImageLibraySelectedOptions } from '../../model/models/image-library'
import ImageLibrarySendCard from './components/image-library-card.vue'
import ImageLibraryTable from './components/image-library-table.vue'
import ImageLibrayFilter from './components/image-libray-filter.vue'

const { imageBankUploadedFile } = storeToRefs(useImageBankStore())

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const selectedOptions = useFormatQueries(queries) as ImageLibraySelectedOptions

  return !selectedOptions.companyId && imageBankUploadedFile.value === null
})
</script>

<template>
  <div class="over-x-hidden pb-20">
    <TopSection
      title="Banco de Imagens"
      subtitle="Biblioteca de Imagens"
      :filter="ImageLibrayFilter"
    />

    <ImageLibrarySendCard />

    <EmptyFilter
      v-if="hasFilters"
      title="Realize um filtro ou anexe um arquivo para começar"
      subtitle="Comece anexando um arquivo ou vá em filtros e busque o tipo de produto desejado"
      :icon="SuFiltering"
    />

    <ImageLibraryTable v-else />
  </div>
</template>
