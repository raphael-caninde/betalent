<script setup lang="tsx">
import { ref, watch } from 'vue'

import { useUpdateImageProduct } from '@/app/planograms/image-bank/model/hooks/use-update-image-product'
import { useUpdateProductDimension } from '@/app/planograms/image-bank/model/hooks/use-update-product'
import ImageUpload from '@/core/components/icons/image-upload.vue'
import TableAspectRatioOff from '@/core/components/icons/table-aspect-ratio-off.vue'

const showDialogEditProduct = defineModel<boolean>('showDialogEditProduct')
const productId = defineModel<number>('productId')
const dimensions = defineModel<{ width: null | string; height: string | null }>('dimensions', {
  default: { height: null, width: null }
})
const imageUrl = defineModel<string>('imageUrl')

watch(imageUrl, () => {
  src.value = imageUrl.value
})

const { mutate: updateProductDimension } = useUpdateProductDimension()
const { mutate: updateImageProduct } = useUpdateImageProduct()

function handleUpdateProduct() {
  if (!productId.value || !dimensions.value || !fileBody.value) return

  const params = {
    productId: productId.value,
    width: Number(dimensions.value.width),
    height: Number(dimensions.value.height)
  }
  updateProductDimension(params)
  updateImageProduct({ productId: productId.value, image: fileBody.value })
  showDialogEditProduct.value = false
}

function resetData() {
  productId.value = 0
  dimensions.value = { height: null, width: null }
  src.value = null
  fileBody.value = undefined
  imageUrl.value = undefined
}

interface FileSelectEvent {
  files: File[]
}

const src = ref<string | null | undefined>(null)
const fileBody = ref<File>()
function onFileSelect(event: FileSelectEvent) {
  const file = event.files[0]
  const reader = new FileReader()

  if (!file) return

  fileBody.value = file

  reader.onload = async (e) => {
    if (e.target?.result) {
      src.value = e.target.result as string
    }
  }

  reader.readAsDataURL(file)
}
</script>

<template>
  <Dialog
    modal
    v-model:visible="showDialogEditProduct"
    pt:root:class="md:!rounded-xl w-full md:w-auto h-full md:h-auto flex flex-col"
    class="max-md:!max-h-none bg-neutral-400"
    @hide="resetData"
  >
    <template #header>
      <p class="text-neutral-600 max-md:font-bold md:text-base">Editar Produto</p>
    </template>
    <section class="max-md:h-[calc(100vh-11rem)] flex flex-col md:flex-row gap-5">
      <div class="md:w-40 border-2 border-dashed dark:border-neutral-600 flex">
        <div
          class="relative w-full h-full card flex flex-col items-center justify-center"
          v-if="!src"
        >
          <FileUpload
            unstyled
            mode="basic"
            customUpload
            accept="image/**"
            @select="onFileSelect"
            auto
            class="absolute opacity-0 inset-0 w-full h-full"
            pt:input:class="hidden"
          />

          <div class="flex flex-col justify-center items-center w-full h-full">
            <ImageUpload class="w-8 h-8" />
            <p class="text-neutral-400">Anexar</p>
            <p class="text-neutral-400">Imagem</p>
          </div>
        </div>
        <img
          v-if="src"
          :src="src"
          alt=""
          class="max-h-full max-w-full object-contain shadow-md rounded-xl mx-auto"
        />
      </div>

      <div class="border-l-[1px]"></div>
      <div class="flex flex-col md:max-w-64">
        <h2 class="pb-2">Trocar imagem</h2>
        <div class="relative w-full h-full card flex flex-col items-center justify-center mb-8">
          <FileUpload
            unstyled
            mode="basic"
            customUpload
            @select="onFileSelect"
            auto
            class="absolute opacity-0 inset-0 w-full h-full"
            pt:input:class="hidden"
          />

          <Button
            unstyled
            label="Anexar nova imagem"
            icon="pi pi-file-arrow-up"
            type="submit"
            class="flex items-center justify-center gap-2 font-medium rounded-full w-full h-12 lg:h-9 text-neutral-500 border-[1px] border-neutral-400 dark:border-neutral-500 md:text-nowrap"
          />
        </div>
        <h2 class="pb-2">Redimensionar produto</h2>
        <div class="flex items-center">
          <div class="flex flex-1 flex-col gap-4">
            <InputText
              class="max-h-9 md:max-w-48"
              placeholder="Altura"
              type="number"
              v-model="dimensions.height"
            />
            <InputText
              class="max-h-9 md:max-w-48"
              placeholder="Largura"
              type="number"
              v-model="dimensions.width"
            />
          </div>
          <TableAspectRatioOff class="ml-2 w-8 h-8" />
        </div>
      </div>
    </section>
    <template #footer>
      <div
        class="z-20 max-md:shadow-[0_-4px_6px_rgba(0,0,0,0.1)] max-md:fixed max-md:inset-x-0 bottom-4 px-4 pt-4 flex w-full gap-4 bg-neutral-50 dark:bg-neutral-950"
      >
        <Button
          label="Cancelar"
          @click="showDialogEditProduct = false"
          rounded
          severity="secondary"
          variant="outlined"
          class="w-full h-10 bg-none"
        />

        <Button label="Salvar" rounded class="w-full h-10" @click="handleUpdateProduct" />
      </div>
    </template>
  </Dialog>
</template>
