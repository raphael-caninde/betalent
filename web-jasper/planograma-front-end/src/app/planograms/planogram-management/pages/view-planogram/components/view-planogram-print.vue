<script setup lang="ts">
import { computed, onMounted, reactive, ref, useTemplateRef, watch } from 'vue'

import SearchPlus from '@/core/components/icons/search-plus.vue'
import { mountGondolaData } from '@/core/infra/helpers/mount-gondola-data'
import type { FixtureType } from '@/core/infra/service/planograms-service'
import type { AssembledGondola, Gondola, Structure } from '@/core/model/models/gondola-component'

import { useFixtureComponent } from '../../../model/hooks/use-get-fixture-component'

const componentRef = defineModel('componentRef')

const filters = defineModel<{
  rupture: boolean
}>('filters', {
  default: {
    rupture: false
  }
})

const planogramsProducts = ref()

const gondulas = defineModel<Gondola>('gondulas')
const { fixtureType } = defineProps<{ fixtureType: FixtureType }>()

watch(gondulas, () => {
  resetData()
  planogramsProducts.value = gondulas.value?.productsPlanogram.map(
    ({ ean, description, module, shelf, overlap, front, back }) => {
      return {
        ean,
        description,
        module,
        shelf,
        overlap,
        front,
        back
      }
    }
  )

  const structure: Structure = JSON.parse(gondulas.value?.structure!)
  const mountedGondola = mountGondolaData(gondulas.value?.productsPlanogram, structure)

  mountedGondola.forEach((module, index) => {
    createdGondola.value.push([module])
    createdStructure.value.push({ 0: structure[index] })
  })

  const modulesLength = mountedGondola.length
  createTableProducts.value = Array(modulesLength)
    .fill(null)
    .map(() => [])

  gondulas.value?.productsPlanogram.forEach(
    ({ ean, details: { description }, module, shelf, overlap, front, back }) => {
      createTableProducts.value[module - 1].push({
        ean,
        description,
        module,
        shelf,
        overlap,
        front,
        back
      })
    }
  )
})

const createdGondola = ref<AssembledGondola[][]>([])
const createdStructure = ref<Structure[]>([])
const createTableProducts = ref()

function resetData() {
  createdGondola.value = []
  createdStructure.value = []
  createTableProducts.value = undefined
  planogramsProducts.value = undefined
  productsOnPDV.value = new Set()
  modifiedProducts.clear()
  scale.value = 1
}

const modifiedProducts = reactive<Map<number, number>>(new Map())
const productsOnPDV = ref<Set<number> | undefined>(new Set())

watch(gondulas, () => {
  setModifiedProducts()
  updateProductsOnPDV()
})

watch(filters.value, () => {
  updateProductsOnPDV()
})

onMounted(() => {
  setModifiedProducts()
  updateProductsOnPDV()
})

function setModifiedProducts() {
  if (gondulas.value && gondulas.value.productsPlanogram) {
    gondulas.value.productsPlanogram.forEach((product) => {
      const existingProduct = modifiedProducts.get(product.productId)

      if (!product.pointOfSale) return

      if (existingProduct !== undefined) return
      modifiedProducts.set(product.productId, product.pointOfSale)
    })
  }
}

function updateProductsOnPDV() {
  if (!filters.value.rupture) {
    productsOnPDV.value = undefined
    return
  }
  productsOnPDV.value = new Set()
  modifiedProducts.forEach((value, key) => {
    if (value) {
      productsOnPDV.value?.add(key)
    } else {
      productsOnPDV.value?.delete(key)
    }
  })
}

const scale = ref(1)
const gondolaRef = useTemplateRef('gondolaRef')

onMounted(() => {
  document.addEventListener('click', () => {
    const gondolaWidth = Number(gondolaRef.value?.$el?.offsetWidth)
    const gondolaHeight = Number(gondolaRef.value?.$el?.offsetHeight)

    const scaleWidth = Number((1300 / gondolaWidth).toFixed(2))
    const scaleHeight = Number((800 / gondolaHeight).toFixed(2))

    const scaleCalculated = Math.min(scaleWidth, scaleHeight)

    scale.value = scaleCalculated < 1 ? scaleCalculated + 0.1 : scaleCalculated
  })
})

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(computed(() => fixtureType))
</script>

<template>
  <div>
    <div class="w-full flex flex-col h-fit justify-center items-center" ref="componentRef">
      <div class="w-full h-dvh flex items-center justify-center">
        <KeepAlive :include="keepAliveInclude">
          <component
            :is="CurrentComponent"
            ref="gondolaRef"
            :gondulas="gondulas"
            :clickOnProducts="() => {}"
            v-model:products-on-pdv="productsOnPDV"
            :style="`transform: scale(${scale});`"
          />
        </KeepAlive>
      </div>

      <div
        class="w-full break-inside-avoid mx-auto items-start flex"
        v-for="(gondola, index) in createdGondola"
        :key="index"
      >
        <div class="h-dvh w-fit flex flex-col items-center justify-center break-inside-avoid">
          <KeepAlive :include="keepAliveInclude">
            <component
              :is="CurrentComponent"
              :isCreation="true"
              :created-gondola="gondola"
              v-model:created-structure="createdStructure[index]"
              :clickOnProducts="() => {}"
              v-model:products-on-pdv="productsOnPDV"
              class="transform scale-100"
            />
          </KeepAlive>
        </div>

        <DataTable
          :value="createTableProducts[index]"
          sortMode="single"
          size="large"
          scrollable
          class="zebra-table break-inside-avoid !border-none !border-transparent bg-white w-[100%] scale-90"
        >
          <template #empty>
            <div class="flex items-center justify-center gap-2 py-8 max-w-[1570px]">
              <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum item com este nome
            </div>
          </template>

          <Column
            sortable
            header="EAN"
            field="ean"
            body-class="!text-neutral-500 text-sm"
            class="sort-filter-ean"
          />

          <Column
            sortable
            header="Descrição"
            field="description"
            body-class="!text-neutral-500 text-sm"
            class="sort-filter-description"
          />

          <Column
            sortable
            header="Modulo"
            field="module"
            body-class="!text-neutral-500 text-sm"
            class="sort-filter-module"
          />

          <Column
            sortable
            header="Prateleira"
            field="shelf"
            body-class="!text-neutral-500 text-sm"
            class="sort-filter-shelf"
          />

          <Column
            sortable
            header="Sobreposição"
            field="overlap"
            body-class="!text-neutral-500 text-sm !text-center"
            class="sort-filter-overlap"
          />

          <Column
            sortable
            header="Frente"
            field="front"
            body-class="!text-neutral-500 text-sm !text-center"
            class="sort-filter-front"
          />

          <Column
            sortable
            header="Profundidade"
            field="back"
            body-class="!text-neutral-500 text-sm !text-center"
            class="sort-filter-back"
          />
        </DataTable>
      </div>
    </div>
  </div>
</template>

<style lang="css">
.zebra-table .p-datatable-tbody tr:nth-child(odd) {
  background-color: #f9fafb !important;
}

.zebra-table .p-datatable-tbody tr:nth-child(even) {
  background-color: #ffffff !important;
}

.zebra-table .p-datatable-tbody > tr > td {
  border-color: transparent !important;
}
</style>
