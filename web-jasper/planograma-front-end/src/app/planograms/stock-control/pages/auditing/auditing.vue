<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'

import BottomBar from '@/core/components/bottom-bar.vue'
import EmptyFilter from '@/core/components/empty-filter.vue'
import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'
import TopSection from '@/core/components/top-section.vue'
import useExitConfirm from '@/core/model/hooks/use-exit-confirm'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramProducts } from '@/core/model/hooks/use-get-planogram-products'
import { useAuditingStore } from '@/core/stores/auditing-store'

import { useUpdateProductsRupture } from '../../model/hooks/use-update-products-rupture'
import AuditingChart from './components/auditing-chart.vue'
import AuditingFilter, { type AuditingSelectedFilter } from './components/auditing-filter.vue'
import AuditingGondola from './components/auditing-gondola.vue'
import AuditingTable from './components/auditing-table.vue'

const { productsOnPDV, auditingProducts, productsOnRupture, modifiedProducts } =
  storeToRefs(useAuditingStore())

onMounted(() => {
  window.addEventListener('beforeunload', preventCloseWindow)
})

onUnmounted(() => {
  window.removeEventListener('beforeunload', preventCloseWindow)
})

function preventCloseWindow(event: BeforeUnloadEvent) {
  event.preventDefault()
}

const hasFilters = computed(() => {
  const { query } = useRoute()
  const queriesFormatted = useFormatQueries(query) as AuditingSelectedFilter

  return queriesFormatted.viewMode && queriesFormatted.planogramId && queriesFormatted.storeId
})

const viewMode = computed(() => {
  const { query } = useRoute()
  const queriesFormatted = useFormatQueries(query) as AuditingSelectedFilter

  return queriesFormatted.viewMode
})

const route = useRoute()
const params = computed(() => {
  const queries = route.query
  const {
    planogramId: planogramIds,
    storeId: storeIds,
    companyId
  } = useFormatQueries(queries) as AuditingSelectedFilter

  return { planogramIds, storeIds, paginate: false, grouped: 1, companyId }
})

const enabled = computed(() => {
  const queries = route.query
  const { planogramId, storeId } = useFormatQueries(queries) as AuditingSelectedFilter

  return !!planogramId && !!storeId
})

const { data: planogramsProducts } = useGetPlanogramProducts(params, enabled)

watch(planogramsProducts, () => {
  const auditingProductsMap = new Map()
  planogramsProducts?.value?.data.map(({ pointOfSale, productId, ...rest }) => {
    auditingProductsMap.set(productId, { ...rest, productId, pointOfSale })
  })

  auditingProducts.value = auditingProductsMap
})

const { mutateAsync: updateProductsRupture } = useUpdateProductsRupture()

watch(
  auditingProducts,
  () => {
    if (!auditingProducts?.value) return
    const auditingProductsList = Array.from(auditingProducts.value.values())

    let productOnPDVQuantity = 0
    let productOnRuptureQuanity = 0

    auditingProductsList?.map(({ pointOfSale, id }) => {
      if (pointOfSale) {
        productOnPDVQuantity = productOnPDVQuantity + 1
        return
      }
      modifiedProducts.value.add(Number(id))
      productOnRuptureQuanity = productOnRuptureQuanity + 1
    })

    productsOnPDV.value = productOnPDVQuantity
    productsOnRupture.value = productOnRuptureQuanity
  },
  { deep: true }
)

const canExit = computed(() => {
  return !modifiedProducts.value.size
})

useExitConfirm('Você tem certeza que deseja sair desta tela, sem enviar a Ruptura?', canExit)

async function handleUpdateProductsRupture() {
  await updateProductsRupture({ products: modifiedProducts.value })
  useAuditingStore().$reset()
}
</script>

<template>
  <div class="pb-[88px]">
    <TopSection
      title="Controle de Estoque"
      subtitle="Auditoria de Produtos em Gôndola"
      :filter="AuditingFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Realize um filtro para começar"
      subtitle="Comece clicando em filtros e busque pelo planograma desejado para realizar a auditoria."
      :icon="SuFiltering"
    />

    <div v-else>
      <AuditingChart />
      <AuditingGondola v-if="viewMode === 'gondola'" />
      <AuditingTable v-if="viewMode === 'list'" />

      <BottomBar>
        <p class="font-medium text-neutral-500">
          Total de Itens Selecionados em Ruptura:
          <span class="text-neutral-600 font-medium sm:ml-2">{{ productsOnRupture }}</span>
        </p>
        <Button
          label="Enviar Ruptura"
          class="!rounded-full !py-4 !px-7 w-fit min-w-fit"
          :class="[
            '!rounded-full !py-4 !px-7 w-fit min-w-fit !border-none transition-colors duration-300',
            !modifiedProducts.size
              ? '!bg-neutral-400 dark:!bg-neutral-500'
              : '!bg-orange-600 hover:!bg-orange-700'
          ]"
          @click="handleUpdateProductsRupture()"
          :disabled="!modifiedProducts.size"
        />
      </BottomBar>
    </div>

    <ConfirmDialog class="!rounded-lg">
      <template #message="slotProps">
        <div class="flex items-center gap-3 fill-danger-500 max-w-[480px]">
          <ExclamationCircleIcon class="w-10 h-10" />
          <p>{{ slotProps.message.message }}</p>
        </div>
      </template>
    </ConfirmDialog>
  </div>
</template>
