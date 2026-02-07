<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import type { AuditingSelectedFilter } from '@/app/planograms/stock-control/pages/auditing/components/auditing-filter.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import { useHandlePrint } from '@/core/components/news/use-handle-print'
import ToolBox from '@/core/components/tool-boxes/tool-box.vue'
import type { FixtureType } from '@/core/infra/service/planograms-service'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramProducts } from '@/core/model/hooks/use-get-planogram-products'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import type { Gondola } from '@/core/model/models/gondola-component'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'
import { useViewPlanogramStore } from '@/core/stores/view-planogram.store'

import { useFixtureComponent } from '../../../model/hooks/use-get-fixture-component'

const { search, searchEan, ean } = storeToRefs(useViewPlanogramStore())

const componentRef = defineModel('componentRef')

const isTenant = useVerifyUserGroup().isTenant

const { data: getMeData } = useGetMe()

function handlePrint() {
  setTimeout(() => {
    useHandlePrint()
  }, 500)
}

const route = useRoute()

const gondulas = defineModel<Gondola>('gondulas')
const { fixtureType } = defineProps<{ fixtureType: FixtureType }>()

const productsOnPDV = ref<Set<number>>(new Set())

const router = useRouter()

const params = computed(() => {
  const queries = route.query
  const {
    planogramId: planogramIds,
    storeId: storeIds,
    companyId
  } = useFormatQueries(queries) as AuditingSelectedFilter

  return {
    planogramIds,
    storeIds,
    paginate: false,
    grouped: 1,
    companyId
  }
})

const enabled = computed(() => {
  const queries = route.query
  const { planogramId, storeId } = useFormatQueries(queries) as AuditingSelectedFilter

  return !!planogramId && !!storeId
})

const { data: planogramsProducts } = useGetPlanogramProducts(params, enabled)

function updateProductsOnPDV() {
  const auditingProducts = new Map()
  planogramsProducts?.value?.data.map(({ pointOfSale, productId, ...rest }) => {
    auditingProducts.set(productId, { ...rest, productId, pointOfSale })
  })

  if (!auditingProducts) return
  const auditingProductsList = Array.from(auditingProducts.values())

  auditingProductsList.map(({ productId, pointOfSale }) => {
    if (pointOfSale) {
      productsOnPDV.value.add(productId)
      return
    }
    productsOnPDV.value.delete(productId)
  })
}

watch(gondulas, () => {
  if (searchEan.value && gondulas.value) {
    router.push({ query: { storeId: gondulas.value.storeId, planogramId: gondulas.value.id } })

    setTimeout(() => {
      ean.value = searchEan.value
    }, 1500)
  }
})

watch([gondulas, planogramsProducts], () => {
  productsOnPDV.value = new Set()
  updateProductsOnPDV()
})

onMounted(() => {
  updateProductsOnPDV()
  const { $reset } = useGondolaVisualizationStore()
  $reset()
})
const { isZoomActive, isMarginActive, isPriceActive, isStockActive, isRuptureActive } = storeToRefs(
  useGondolaVisualizationStore()
)

function searchProduct() {
  searchEan.value = search.value
}

watch(ean, () => {
  search.value = undefined
  searchEan.value = undefined
})

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(computed(() => fixtureType))

function hasPermission(name: string) {
  return computed(
    () => !getMeData.value?.screens['Visualizar Planograma']?.includes(name) && isTenant.value
  )
}
</script>

<template>
  <TabPanel value="0" class="!px-0">
    <div
      class="bg-neutral-50 dark:bg-neutral-950 text-black rounded-xl pt-10 pb-16 h-fit flex flex-col"
    >
      <div
        class="flex justify-between px-10 items-center gap-5 flex-wrap max-xl:flex-col max-md:mb-0"
      >
        <div class="max-xl:w-full flex gap-4">
          <IconField class="flex items-center">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              placeholder="Pesquisar ID/EAN"
              class="h-9 !rounded-lg dark:!border-neutral-600 max-xl:w-full max-w-[192px] min-w-[192px]"
              id="searchInputGondola"
            />
          </IconField>
          <Button @click="searchProduct" class="!h-10 !rounded-full" label="Pesquisar Produto" />
        </div>

        <div class="flex gap-5 text-neutral-950 dark:text-neutral-50 flex-wrap justify-center">
          <ToolBox
            :aditional-validator="hasPermission('Visualizar Estoque no Planograma').value"
            text="Você não tem permissão para alterar essa configuração"
            div-class="flex gap-2"
          >
            <p>Estoque</p>
            <ToggleSwitch
              v-model="isStockActive"
              :disabled="hasPermission('Visualizar Estoque no Planograma').value"
              @update:model-value="
                (value) => {
                  if (value) {
                    isMarginActive = false
                    isPriceActive = false
                  }
                }
              "
            />
          </ToolBox>

          <ToolBox
            :aditional-validator="hasPermission('Visualizar Margem no Planograma').value"
            text="Você não tem permissão para alterar essa configuração"
            div-class="flex gap-2"
          >
            <p>Margem</p>
            <ToggleSwitch
              v-model="isMarginActive"
              :disabled="hasPermission('Visualizar Margem no Planograma').value"
              @update:model-value="
                (value) => {
                  if (value) {
                    isStockActive = false
                    isPriceActive = false
                    isRuptureActive = false
                  }
                }
              "
            />
          </ToolBox>

          <ToolBox
            :aditional-validator="hasPermission('Visualizar Preço no Planograma').value"
            text="Você não tem permissão para alterar essa configuração"
            div-class="flex gap-2"
          >
            <p>Preço</p>
            <ToggleSwitch
              v-model="isPriceActive"
              :disabled="hasPermission('Visualizar Preço no Planograma').value"
              @update:model-value="
                (value) => {
                  if (value) {
                    isStockActive = false
                    isMarginActive = false
                    isRuptureActive = false
                  }
                }
              "
            />
          </ToolBox>

          <ToolBox
            :aditional-validator="hasPermission('Visualizar Ruptura no Planograma').value"
            text="Você não tem permissão para alterar essa configuração"
            div-class="flex gap-2"
          >
            <p>Ruptura</p>
            <ToggleSwitch
              v-model="isRuptureActive"
              :disabled="hasPermission('Visualizar Ruptura no Planograma').value"
              @update:model-value="
                (value) => {
                  if (value) {
                    isPriceActive = false
                    isMarginActive = false
                  }
                }
              "
            />
          </ToolBox>

          <ToolBox
            :aditional-validator="hasPermission('Ativar Zoom no Planograma').value"
            text="Você não tem permissão para alterar essa configuração"
            div-class="flex gap-2"
          >
            <p>Zoom</p>
            <ToggleSwitch
              v-model="isZoomActive"
              :disabled="hasPermission('Ativar Zoom no Planograma').value"
            />
          </ToolBox>
        </div>

        <Button
          unstyled
          @click="handlePrint"
          class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
        >
          <template #default>
            <div class="flex items-center gap-6 text-neutral-950 dark:text-neutral-50">
              <p>Imprimir</p>
              <ChevronDownIcon class="w-6 fill-neutral-50" />
            </div>
          </template>
        </Button>
      </div>

      <div
        class="w-full pt-20 h-fit px-10 overflow-x-auto flex flex-col relative pb-12 max-md:pb-0 max-md:px-0 view-planogram"
      >
        <KeepAlive :include="keepAliveInclude">
          <component
            :is="CurrentComponent"
            ref="componentRef"
            v-model:gondulas="gondulas"
            :clickOnProducts="() => {}"
            v-model:products-on-pdv="productsOnPDV"
            v-model:search-product="ean"
            class="trasnform max-md:scale-75 max-md:mx-0 gondola"
          />
        </KeepAlive>
      </div>
    </div>
  </TabPanel>
</template>
