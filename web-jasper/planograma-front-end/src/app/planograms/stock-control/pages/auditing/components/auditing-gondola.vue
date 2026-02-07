<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { useConfirm } from 'primevue/useconfirm'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { useFixtureComponent } from '@/app/planograms/planogram-management/model/hooks/use-get-fixture-component'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'
import type { GondulaProduct } from '@/core/model/models/planogram-products'
import { useAuditingStore } from '@/core/stores/auditing-store'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'

import type { AuditingSelectedFilter } from './auditing-filter.vue'

const { auditingProducts, modifiedProducts } = storeToRefs(useAuditingStore())
const { isStockActive, isRuptureActive } = storeToRefs(useGondolaVisualizationStore())

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const { planogramId, companyId } = useFormatQueries(queries) as AuditingSelectedFilter

  return { planogramId, companyId }
})
const { data: gondulas } = useGetPlanogramsMount(params)

const productsOnPDV = ref<Set<number>>(new Set())

watch([gondulas, auditingProducts], () => {
  productsOnPDV.value = new Set()
  updateProductsOnPDV()
})

onMounted(() => {
  updateProductsOnPDV()
  isStockActive.value = true
  isRuptureActive.value = true
})

onUnmounted(() => {
  isStockActive.value = false
})

function togglePointOfSale(productId: number) {
  const PDV = auditingProducts?.value?.get(productId)?.pointOfSale
  const product = auditingProducts?.value?.get(productId)
  if (!product) return
  auditingProducts?.value?.set(productId, { ...product, pointOfSale: !PDV })
  modifiedProducts.value.add(Number(product.id))
}

const confirm = useConfirm()

function updateProductsOnPDV() {
  if (!auditingProducts?.value) return
  const auditingProductsList = Array.from(auditingProducts.value.values())

  auditingProductsList.map(({ productId, pointOfSale }) => {
    if (pointOfSale) {
      productsOnPDV.value.add(productId)
      return
    }
    productsOnPDV.value.delete(productId)
  })
}

function confirmRupture(product: GondulaProduct) {
  confirm.require({
    message: 'Deseja marcar o produto com Ruptura?',
    header: 'Confirmação',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !py-3 !px-4 !h-10 !text-base !font-medium'
    },
    acceptProps: {
      label: 'Confirmar',
      class: '!rounded-full !py-3 !px-3 !bg-success-500 !border-none !h-10 !text-base !font-medium'
    },

    accept: () => {
      togglePointOfSale(product.productId)
      updateProductsOnPDV()
    }
  })
}

function uncheckRupture(product: GondulaProduct) {
  confirm.require({
    message: 'Deseja desmarcar o produto marcado com Ruptura?',
    header: 'Confirmação',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !py-3 !px-4 !h-10 !text-base !font-medium'
    },
    acceptProps: {
      label: 'Desmarcar',
      class: '!rounded-full !py-3 !px-3 !bg-danger-400 !border-none !h-10 !text-base !font-medium'
    },

    accept: () => {
      togglePointOfSale(product.productId)
      updateProductsOnPDV()
    }
  })
}

const clickOnProducts = (product: GondulaProduct) => {
  const isMarkedAsRupture = auditingProducts.value?.get(product.productId)?.pointOfSale

  if (isMarkedAsRupture) {
    confirmRupture(product)
  } else {
    uncheckRupture(product)
  }
}

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(
  computed(() => gondulas.value?.fixtureType)
)
</script>
<template>
  <div
    class="bg-neutral-50 dark:bg-neutral-950 w-full mt-8 overflow-x-auto rounded-xl h-fit py-20 flex !items-end workspace"
  >
    <div class="w-full h-fit mx-10">
      <KeepAlive :include="keepAliveInclude">
        <CurrentComponent
          v-model:gondulas="gondulas"
          :clickOnProducts="clickOnProducts"
          v-model:products-on-pdv="productsOnPDV"
        />
      </KeepAlive>
    </div>
  </div>
</template>
