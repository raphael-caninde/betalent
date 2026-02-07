<script setup lang="tsx">
import { TaAspectRatio, TaAspectRatioOff } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import type { FileUploadSelectEvent } from 'primevue/fileupload'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { useGetImageBank } from '@/app/planograms/image-bank/model/hooks/use-get-image-bank'
import { useUpdateImageProduct } from '@/app/planograms/image-bank/model/hooks/use-update-image-product'
import { useUpdateProductDimension } from '@/app/planograms/image-bank/model/hooks/use-update-product'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

import { useGondolaEditProductStore } from '../../../../../../core/stores/gondola-store'
import type { SelectedFilter } from './create-planogram-filter.vue'

const { editProductModal, product, index } = storeToRefs(useGondolaEditProductStore())
const { createdGondola, imageWidthSpecific } = storeToRefs(useCreateGondolaStore())

const { isWebjasper } = useVerifyUserGroup()

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as SelectedFilter

  if (!product.value?.ean) return {}

  return {
    eans: [product.value.ean],
    companyId: queriesFormatted.companyId
  }
})

const { data: imageBank } = useGetImageBank(params, isWebjasper)

watch(imageBank, () => {
  if (!imageBank.value?.data[0]) return

  productDimensions.value = {
    ...imageBank.value?.data[0],
    width: imageWidthSpecific.value
      ? product.value?.imageWidth! / 2.6
      : Number(imageBank.value?.data[0].width),
    height: imageWidthSpecific.value
      ? keepHeightProportional(product.value?.imageWidth! / 2.6)
      : Number(imageBank.value?.data[0].height)
  }
})

export interface ImageDimensions {
  id: number
  ean: string
  description: string
  height: number
  width: number
  imageUrl: string
}

const productDimensions = ref<ImageDimensions>()

const src = ref<string | null | undefined>(null)
const fileBody = ref<File>()
function onFileSelect(event: FileUploadSelectEvent) {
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

function resetData() {
  product.value = undefined
  src.value = undefined
  fileBody.value = undefined
  index.value = {
    moduleIndex: undefined,
    productIndex: undefined,
    shelfIndex: undefined
  }
  proportional.value = true
}

const { mutateAsync: updateProductDimension } = useUpdateProductDimension()
const { mutate: updateImageProduct } = useUpdateImageProduct()

async function handleUpdateProduct() {
  if (imageWidthSpecific.value) {
    editProductModal.value = false
    return
  }

  if (!productDimensions.value?.id) return

  const params = {
    productId: productDimensions.value?.id,
    width: productDimensions.value?.width || null,
    height: productDimensions.value?.height || null
  }

  await updateProductDimension(params)

  if (fileBody.value) {
    updateImageProduct({ productId: productDimensions.value?.id, image: fileBody.value })
  }
  editProductModal.value = false
}

const proportional = ref(true)

function keepWidthProportional(newHeight: number) {
  if (!proportional.value) return productDimensions.value?.width!
  const imageDimensions = imageBank.value?.data[0]
  if (!imageDimensions) return 0
  const proportionality = Number(imageDimensions?.width) / Number(imageDimensions?.height)
  const newWidth = proportionality * newHeight
  return newWidth
}

function keepHeightProportional(newWidth?: number) {
  const module = createdGondola?.value![index.value.moduleIndex!]
  const shelf = module.shelves[index.value.shelfIndex!]

  if (!newWidth) return productDimensions.value?.height!

  shelf.products.forEach((productGondola) => {
    if (productGondola.details.id === product.value?.details.id) {
      productGondola.imageWidth = newWidth * 2.6
    }
  })

  if (!proportional.value) return productDimensions.value?.height!
  const imageDimensions = imageBank.value?.data[0]
  if (!imageDimensions) return productDimensions.value?.height!
  const proportionality = Number(imageDimensions?.height) / Number(imageDimensions?.width)
  const newHeight = proportionality * newWidth
  return newHeight
}

const widthImage = computed(() => {
  if (!productDimensions.value) return
  const proportionality = productDimensions.value?.width / productDimensions.value?.height
  return 120 * proportionality
})

const heightImage = computed(() => {
  if (!productDimensions.value) return
  const proportionality = productDimensions.value?.height / productDimensions.value?.width
  return 120 * proportionality
})
</script>

<template>
  <Dialog
    @hide="resetData"
    v-model:visible="editProductModal"
    modal
    :header="
      imageWidthSpecific ? 'Editar Produto no Planograma' : 'Editar Produto na Base de Dados'
    "
    class="!rounded-lg"
  >
    <div class="flex items-center h-full">
      <img
        class="max-h-[300px] max-w-[300px]"
        :style="{ height: `${heightImage}px`, width: `${widthImage}px` }"
        :src="
          src ? src : `https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${product?.ean}`
        "
        alt=""
      />

      <div class="border-l border-neutral-600 pl-5 ml-5">
        <p class="mb-2" v-if="!imageWidthSpecific">Trocar Imagem</p>
        <div
          class="relative w-full h-full card flex flex-col items-center justify-center mb-8"
          v-if="!imageWidthSpecific"
        >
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
            label="Anexar Imagem"
            icon="pi pi-file-arrow-up"
            type="submit"
            class="font-medium rounded-full w-full h-12 lg:h-9 text-neutral-500 border-[1px] border-neutral-400 dark:border-neutral-500 md:text-nowrap"
          />
        </div>

        <p class="mb-2" :class="imageWidthSpecific ? 'mt-0' : 'mt-8'">Redimensionar Produto</p>
        <div class="flex items-center gap-4">
          <div class="flex flex-col">
            <label class="mb-1 ml-3 text-sm font-medium" for="" v-if="!imageWidthSpecific"
              >Altura</label
            >
            <InputNumber
              v-if="productDimensions && !imageWidthSpecific"
              v-model:modelValue="productDimensions.height"
              placeholder="Altura"
              :maxFractionDigits="2"
              suffix=" cm"
              showButtons
              :step="0.1"
              @update:modelValue="
                (e) => {
                  if (!productDimensions) return
                  productDimensions.width = keepWidthProportional(e)
                }
              "
            />
            <label class="mb-1 ml-3 text-sm font-medium mt-4" for="">Largura</label>
            <InputNumber
              v-if="productDimensions"
              v-model="productDimensions.width"
              placeholder="Largura"
              :maxFractionDigits="2"
              suffix=" cm"
              showButtons
              :step="0.1"
              @update:modelValue="
                (e) => {
                  if (!productDimensions) return
                  productDimensions.height = keepHeightProportional(e)
                }
              "
            />
          </div>

          <Button unstyled v-if="proportional" @click="proportional = false">
            <TaAspectRatioOff class="stroke-neutral-500 w-10 h-10" />
          </Button>

          <Button unstyled v-else @click="proportional = true">
            <TaAspectRatio class="stroke-neutral-500 w-10 h-10"
          /></Button>
        </div>
      </div>
    </div>
    <template #footer>
      <div class="flex gap-4 w-full pt-5">
        <Button
          label="Cancelar"
          unstyled
          @click="editProductModal = false"
          class="!rounded-[32px] w-full !h-10 text-neutral-600 dark:text-neutral-400 border border-neutral-800"
        />

        <Button
          @click="handleUpdateProduct"
          label="Salvar"
          class="close !rounded-[32px] w-full !h-10 !text-primary-50"
        />
      </div>
    </template>
  </Dialog>
</template>
