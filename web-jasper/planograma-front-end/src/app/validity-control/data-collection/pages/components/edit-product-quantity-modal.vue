<script setup lang="tsx">
import { ref } from 'vue'

import { useUpdateProductQuantity } from '../../model/hooks/use-update-product-quantity'

const visible = defineModel<boolean>('visible')
const productId = defineModel<number>('productId')

const { mutateAsync: updateProductQuantity } = useUpdateProductQuantity()

const productQuantity = ref(0)

function resetData() {
  productQuantity.value = 0
  productId.value = undefined
}

async function handleUpdateProductQuantity() {
  if (!productId.value) return

  await updateProductQuantity({
    productId: productId.value,
    quantity: productQuantity.value
  })

  visible.value = false
}
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    @hide="resetData"
    header="Editar Quantidade do Produto"
    :style="{ width: '25rem' }"
  >
    <div>
      <div class="flex flex-col w-full gap-2">
        <label class="dark:text-neutral-50 text-neutral-950"></label>
        <InputNumber
          showButtons
          v-model="productQuantity"
          buttonLayout="horizontal"
          :min="0"
          :max="99999999"
          class="w-full h-11"
          input-class="w-full rounded-xl text-center"
          increment-button-icon="pi pi-plus"
          decrement-button-icon="pi pi-minus"
        />
      </div>

      <div class="flex gap-4 mt-10">
        <Button
          @click="visible = false"
          label="Cancelar"
          rounded
          severity="contrast"
          class="h-10 w-full"
        />
        <Button @click="handleUpdateProductQuantity" rounded label="Editar" class="h-10 w-full" />
      </div>
    </div>
  </Dialog>
</template>
