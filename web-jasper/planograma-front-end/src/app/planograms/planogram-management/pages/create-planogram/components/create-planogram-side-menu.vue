<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import ChevronUpIcon from '@/core/components/icons/chevron-up-icon.vue'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaStore } from '@/core/stores/gondola-store'

const { productSelected, productIndex, shelfOverflowX } = storeToRefs(useGondolaStore())
const { createdGondola } = storeToRefs(useCreateGondolaStore())

const { isTenant } = useVerifyUserGroup()

const optionsIsExapanded = ref(true)

onMounted(() => {
  document.addEventListener('click', () => {
    setTimeout(() => {
      const element = document.getElementsByClassName('dashboard-height')
      heightExpended.value = element[0].clientHeight
    }, 1500)
  })
})

watch(createdGondola, () => {
  const element = document.getElementsByClassName('dashboard-height')
  heightExpended.value = element[0].clientHeight
})

const heightExpended = ref(0)

const front = ref(0)

function handleSetFront(value: number) {
  if (
    !productSelected.value?.module ||
    !productSelected.value ||
    productIndex.value === undefined ||
    !createdGondola.value
  )
    return

  const product =
    createdGondola.value[productSelected.value.module - 1].shelves[productSelected.value.shelf - 1]
      .products[productIndex.value]

  product.front = value
}

function handleRotate() {
  if (
    !productSelected.value?.module ||
    !productSelected.value ||
    productIndex.value === undefined ||
    !createdGondola.value
  )
    return

  const product =
    createdGondola.value[productSelected.value.module - 1].shelves[productSelected.value.shelf - 1]
      .products[productIndex.value]

  product.rotation = product.rotation === 270 ? 0 : product.rotation + 90
}

function handleImageType(type: number) {
  if (
    !productSelected.value?.module ||
    !productSelected.value ||
    productIndex.value === undefined ||
    !createdGondola.value
  )
    return

  const product =
    createdGondola.value[productSelected.value.module - 1].shelves[productSelected.value.shelf - 1]
      .products[productIndex.value]

  product.type = `${type}`
}

watch(
  productSelected,
  () => {
    if (!productSelected.value?.module || productIndex.value === undefined) return

    const product =
      createdGondola.value![productSelected.value.module - 1].shelves[
        productSelected.value.shelf - 1
      ].products[productIndex.value]

    front.value = product?.front
  },
  { deep: true }
)

const route = useRoute()
const isEditTenant = route.path.includes('editar') && isTenant
</script>

<template>
  <div
    :class="[
      'bg-neutral-50 dark:bg-neutral-950 rounded-xl py-6 px-4 relative transition-all duration-1000 ease-in-out overflow-x-hidden product-front',
      { 'overflow-y-auto': optionsIsExapanded, 'overflow-y-hidden': !optionsIsExapanded }
    ]"
    :style="{ height: optionsIsExapanded ? `${heightExpended}px` : '80px' }"
  >
    <div class="flex justify-between">
      <p class="mb-10 font-medium">Menu Prateleira</p>

      <Button
        @click="optionsIsExapanded = !optionsIsExapanded"
        unstyled
        class="top-[15px] -left-[25px] flex items-center justify-center min-w-[25px] max-w-[25px] min-h-[25px] max-h-[25px] bg-neutral-50 dark:bg-neutral-950 rounded-l-full"
      >
        <ChevronUpIcon
          class="transition-all duration-1000 ease-in-out"
          :class="['stroke-primary-500 w-5', optionsIsExapanded ? 'rotate-180' : 'rotate-0']"
        />
      </Button>
    </div>

    <div class="w-[226px] h-[168px] p-5 rounded-lg border border-neutral-300">
      <img
        alt=""
        class="w-full h-full object-contain"
        :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${productSelected?.ean}`"
      />
    </div>

    <div class="flex flex-col gap-5 mt-10" v-if="productIndex !== undefined">
      <div>
        <p class="font-medium mb-2">Descrição</p>

        <p>{{ productSelected?.description }}</p>
      </div>

      <div class="flex gap-5 justify-between">
        <p class="font-medium">EAN</p>

        <p>{{ productSelected?.ean }}</p>
      </div>

      <div class="flex gap-5 justify-between">
        <p class="font-medium">Prateleira</p>
        <p>{{ productSelected?.shelf }}</p>
      </div>

      <div class="flex gap-5 justify-between">
        <p class="font-medium">Módulo</p>

        <p>{{ productSelected?.module }}</p>
      </div>

      <div>
        <p class="font-medium mb-2">Frentes</p>

        <div class="flex gap-4">
          <Button
            icon="pi pi-minus"
            outlined
            severity="secondary"
            class="!w-20"
            @click="
              () => {
                if (front === 1) return
                handleSetFront(front - 1)
              }
            "
          />
          <InputNumber
            v-model="front"
            input-class="!w-[50%]"
            :readonly="isEditTenant"
            @update:model-value="
              (value) => {
                handleSetFront(value)
              }
            "
          />
          <Button
            icon="pi pi-plus"
            outlined
            severity="secondary"
            :disabled="isEditTenant && shelfOverflowX"
            class="!w-20"
            @click="
              () => {
                handleSetFront(front + 1)
              }
            "
          />
        </div>
      </div>

      <div class="flex flex-col gap-2 justify-between">
        <p class="font-medium">Ângulo: {{ productSelected?.rotation }}º</p>

        <Button label="Rotacionar" @click="handleRotate" rounded />
      </div>

      <div class="flex flex-col gap-2 justify-between">
        <p class="font-medium">Tipo da imagem</p>
        <div class="grid grid-cols-2 gap-2">
          <div
            v-for="(n, index) in 5"
            :key="index"
            class="flex flex-col items-center gap-2 border-2 border-neutral-500 rounded-lg p-3"
            :class="Number(productSelected?.type) === index && 'border-primary'"
            @click="() => handleImageType(index)"
          >
            <img
              alt=""
              class="w-10 h-full object-contain"
              :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${productSelected?.ean}&image_type=${index}`"
            />
            <p>Tipo {{ n }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
