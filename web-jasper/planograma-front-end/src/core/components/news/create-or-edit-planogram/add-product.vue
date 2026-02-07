<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { useConfirm } from 'primevue/useconfirm'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import type { GondulaProduct } from '@/core/model/models/planogram-products'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaStore } from '@/core/stores/gondola-store'
import { CreateOrEditPlanogramFactory } from '@/infra/hooks/HTTP/planograms/create-or-edit-planogram-hooks'
import type { SearchProductsParams } from '@/infra/models/planogram/create-or-edit-planogram-models'

import AppLoading from '../../app-loading.vue'
import GondolaProductsZoom from '../../gondola/gondola-products/gondola-products-zoom.vue'

const { productsAdded, productsPlanogram } = storeToRefs(useCreateGondolaStore())
const { addProductVisible } = storeToRefs(useGondolaStore())

const productsSelected = ref<Map<string | number, GondulaProduct>>(new Map())

const productsExistInPlanogram = ref<Map<string | number, GondulaProduct>>(new Map())

const route = useRoute()

const inputSearch = ref()
const search = ref()

const params = computed(() => {
  const queries = route.query
  const { planogramId, storeId, companyId } = useFormatQueries(queries) as SearchProductsParams
  return {
    storeId,
    planogramId,
    search: search.value,
    companyId
  }
})

const { useSearchProducts } = CreateOrEditPlanogramFactory()

const { data: products, isLoading } = useSearchProducts(params)

watch(products, () => {
  products.value?.forEach((product) => {
    const productAlreadyExist = productsPlanogram.value.has(product.details.id)
    if (productAlreadyExist) {
      productsExistInPlanogram.value.set(product.details.id, product)
    }
  })
})

function handleSelectProduct(product: GondulaProduct) {
  if (productsExistInPlanogram.value.has(product.details.id)) {
    productExist()
    return
  }

  if (productsSelected.value.has(product.details.id)) {
    productsSelected.value.delete(product.details.id)
    return
  }
  productsSelected.value.set(product.details.id, product)
}

function handleCancel() {
  addProductVisible.value = false
  productsSelected.value.clear()
}

function handleAddProduct() {
  productsSelected.value.forEach((product) => {
    productsAdded.value.set(product.details.id, { ...product, removed: 1 })
  })

  productsSelected.value.clear()
  addProductVisible.value = false
}

function handleHide() {
  productsSelected.value.clear()
  inputSearch.value = undefined
  search.value = undefined
}

function handleSearch() {
  search.value = inputSearch.value
}

const confirm = useConfirm()

const productExist = () => {
  confirm.require({
    message: 'Não é possível adicionar este produto, pois ele já existe no planograma. ',
    header: 'Produto já existe no planograma',
    icon: 'pi pi-exclamation-circle',
    rejectProps: {
      class: '!hidden'
    },
    acceptProps: {
      label: 'Entendi',
      class: '!rounded-full !h-10 w-[160px] '
    },
    accept: () => {}
  })
}
</script>

<template>
  <Dialog
    v-model:visible="addProductVisible"
    modal
    header="Adicionar Produto"
    class="!rounded-lg !px-3"
    @hide="handleHide"
  >
    <div class="flex flex-col w-[740px] max-w-[740px]">
      <span class="text-sm mb-5 flex gap-3"
        ><i class="pi pi-exclamation-circle !text-[20px] text-danger-500" />Para adicionar um
        produto insira o código EAN ou busque pelo seu nome</span
      >

      <div class="flex gap-4">
        <IconField class="w-full mb-7">
          <InputIcon class="pi pi-search" />
          <InputText
            class="w-full !h-12 !rounded-xl"
            placeholder="Pesquisar produto/Cód EAN/ID"
            v-model="inputSearch"
          />
        </IconField>

        <Button :loading="isLoading" @click="handleSearch" class="!h-12" label="Buscar" />
      </div>

      <div
        class="border border-dashed border-neutral-300 h-[260px] rounded-xl p-2 overflow-hidden text-[10px]"
      >
        <p class="mb-2">Produtos encontrados</p>
        <div class="w-full h-full overflow-auto flex flex-wrap gap-2 pb-8">
          <div class="w-full h-full overflow-auto flex flex-wrap gap-2 pb-8" v-if="!isLoading">
            <div
              v-for="(product, index) in products"
              class="max-w-[24%] w-full items-center border-2 border-neutral-900 p-2 flex gap-2 rounded-md"
              :class="
                (productsSelected.has(product.details.id) ||
                  productsExistInPlanogram.has(product.details.id)) &&
                'border-primary-500'
              "
              :key="product.details.id"
              :id="`${index}${product.ean}`"
              @click="() => handleSelectProduct(product)"
            >
              <img
                class="w-[30px] min-w-[30px] max-w-[30px] h-auto"
                :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${product.ean}`"
                alt=""
                loading="lazy"
              />

              <div>
                <p>ID: {{ product.details.id }}</p>
                <p>EAN: {{ product.ean }}</p>
                <p class="line-clamp-3">Descrição: {{ product.description }}</p>
              </div>

              <GondolaProductsZoom
                :product="product"
                :context-menu-index="`${index}${product.ean}`"
              />
            </div>
          </div>
          <AppLoading v-else class="!w-[200px] !h-[200px]" />
        </div>
      </div>
    </div>
    <template #footer>
      <div class="flex gap-4">
        <Button
          label="Cancelar"
          unstyled
          @click="handleCancel"
          class="!rounded-[32px] !w-[130px] !h-10 min-w-[130px] text-neutral-600 dark:text-neutral-400 border border-neutral-800"
        />

        <Button
          label="Adicionar"
          class="close !rounded-[32px] !w-[130px] min-w-[130px] !h-10"
          @click="handleAddProduct"
        />
      </div>
    </template>
  </Dialog>
  <ConfirmDialog>
    <template #message="slotProps">
      <div class="flex gap-4 fill-danger-500 !w-full !max-w-[500px] items-center mb-10">
        <i class="!text-[24px] pi pi-info-circle text-red-500" />
        <p>{{ slotProps?.message?.message }}</p>
      </div>
    </template>
  </ConfirmDialog>
</template>
