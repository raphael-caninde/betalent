<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, type ComputedRef, onMounted, ref, watch } from 'vue'

import { CheckStandHooks } from '@/app/trade/negotiation-center/infra/check-stand-service'
import AppLoading from '@/core/components/app-loading.vue'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import MageImageUploadIcon from '@/core/components/icons/mage-image-upload-icon.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useCheckStandStore } from '@/core/stores/check-stand-store'

const { editNegotiation, editNegotiationId, tabValue } = storeToRefs(useCheckStandStore())

const params = computed(() => {
  return editNegotiationId.value
})

const { data: checkStandNegotiation } = CheckStandHooks.useGetNegotiationById(params)
const { mutateAsync: executeNegotiation, isPending } = CheckStandHooks.useExecuteNegotiation()

watch(checkStandNegotiation, () => {
  setExistingNegotiation()
})

onMounted(() => {
  setExistingNegotiation()
})

function setExistingNegotiation() {
  if (!checkStandNegotiation.value?.data) return

  const negotiation = checkStandNegotiation.value.data

  editNegotiationsBody.value.assemblyPeriod = negotiation?.start_execution_date
    ? [
        DateHelpers.isoToLocaleIso(negotiation.start_execution_date),
        DateHelpers.isoToLocaleIso(negotiation.end_execution_date)
      ]
    : undefined

  editNegotiationsBody.value.negotiationPeriod = negotiation?.start_negotiation_date
    ? [
        DateHelpers.isoToLocaleIso(negotiation.start_negotiation_date),
        DateHelpers.isoToLocaleIso(negotiation.end_negotiation_date)
      ]
    : undefined

  editNegotiationsBody.value.value = Number(negotiation.value)
  editNegotiationsBody.value.observation = negotiation.observations

  editNegotiationsBody.value.category = negotiation.category
  editNegotiationsBody.value.storeId = Number(negotiation.store_id)

  negotiationId.value = negotiation.id
  contractId.value = negotiation?.contract?.id
  fileName.value = negotiation?.files?.[0]?.split('/')?.at(-1) || 'Nenhum arquivo anexado'

  const suppliers = JSON.parse(negotiation.suppliers)
  const products = JSON.parse(negotiation.products)

  editNegotiationsBody.value.supplier[0] = suppliers.group_1.map(
    ({ id, name }: { id: string; name: string }) => {
      return { value: id, label: name }
    }
  )
  editNegotiationsBody.value.supplier[1] = suppliers?.group_2?.map(
    ({ id, name }: { id: string; name: string }) => {
      return { value: id, label: name }
    }
  )

  editNegotiationsBody.value.supplier[2] = suppliers?.group_3?.map(
    ({ id, name }: { id: string; name: string }) => {
      return { value: id, label: name }
    }
  )

  editNegotiationsBody.value.products[0] = products.group_1.map(
    ({ product_client_id, name }: { product_client_id: string; name: string }) => {
      return { value: product_client_id, label: name }
    }
  )

  editNegotiationsBody.value.products[1] = products?.group_2?.map(
    ({ product_client_id, name }: { product_client_id: string; name: string }) => {
      return { value: product_client_id, label: name }
    }
  )

  editNegotiationsBody.value.products[2] = products?.group_3?.map(
    ({ product_client_id, name }: { product_client_id: string; name: string }) => {
      return { value: product_client_id, label: name }
    }
  )

  // fileUrl.value = checkStandNegotiation.value.data?.files?.[0] || null
}

const negotiationId = ref<number>()
const contractId = ref<number>()
const fileName = ref<string>()

interface NegotiationBody {
  negotiationPeriod?: Date[]
  assemblyPeriod?: Date[]
  observation?: string
  value?: number
  products: Record<number, { value: number; label: string }[] | undefined>
  supplier: Record<number, { value: number; label: string }[] | undefined>
  category?: string
  storeId?: number
}

const editNegotiationsBody = ref<NegotiationBody>({
  negotiationPeriod: undefined,
  assemblyPeriod: undefined,
  observation: undefined,
  value: undefined,
  products: {
    0: [],
    1: undefined,
    2: undefined
  },
  supplier: {
    0: [],
    1: undefined,
    2: undefined
  },
  category: undefined,
  storeId: undefined
})

const { isTenant } = useVerifyUserGroup()
const { data: storeOptions } = FilterHooks.tenant.useGetStores(isTenant)
const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
const { data: supplierOptions } = FilterHooks.tenant.useGetSuppliers(isTenant)

function back() {
  editNegotiation.value = false
  editNegotiationId.value = undefined
  tabValue.value = '1'
}

interface FileSelectEvent {
  files: File[]
}

const src = ref<string | null | undefined>(null)
const fileBody = ref<File>()
const executionComment = ref()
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

function handleDeleteImage() {
  src.value = null
  fileBody.value = undefined
}

async function handleExecuteNegotiation() {
  if (!negotiationId.value || !fileBody.value) return

  await executeNegotiation({
    negotiationId: negotiationId.value,
    image: fileBody.value,
    execution_comment: executionComment.value
  })

  editNegotiation.value = false
  editNegotiationId.value = undefined
  tabValue.value = '1'
}

const productsSupplierParams = computed(() => {
  return {
    supplierIds: editNegotiationsBody?.value?.supplier[0]?.map(({ value }) => {
      return value
    })
  }
})

const { data: productsSupplierOptions } =
  FilterHooks.tenant.useGetProductsSupplier(productsSupplierParams)

const productsSupplier2Params = computed(() => {
  return {
    supplierIds: editNegotiationsBody?.value?.supplier[1]?.map(({ value }) => {
      return value
    })
  }
})

const { data: productsSupplier2Options } =
  FilterHooks.tenant.useGetProductsSupplier(productsSupplier2Params)

const productsSupplier3Params = computed(() => {
  return {
    supplierIds: editNegotiationsBody?.value?.supplier[2]?.map(({ value }) => {
      return value
    })
  }
})

const { data: productsSupplier3Options } =
  FilterHooks.tenant.useGetProductsSupplier(productsSupplier3Params)

const productsSupplier: ComputedRef<
  Record<
    number,
    | {
        value: string
        label: string
      }[]
    | undefined
  >
> = computed(() => {
  return {
    0: productsSupplierOptions.value,
    1: productsSupplier2Options.value,
    2: productsSupplier3Options.value
  }
})

/*
function getMimeTypeFromFileName(filename: string): string {
  const extension = filename.split('.').pop()?.toLowerCase() || ''
  const mimeTypes: Record<string, string> = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    pdf: 'application/pdf'
  }
  return mimeTypes[extension] || 'application/octet-stream'
}

async function handleDownloadFile() {
  const fileUrl = checkStandNegotiation.value?.data?.files?.[0]
  const fileName = fileUrl?.split('/').pop() || 'arquivo_anexado'

  if (!fileUrl) {
    console.warn('Nenhum arquivo disponível para download.')
    return
  }

  try {
    const response = await fetch(`${fileUrl}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) throw new Error('Erro ao baixar o arquivo')

    const blob = await response.blob()
    const contentType = response.headers.get('content-type') || getMimeTypeFromFileName(fileName)
    const correctedBlob = new Blob([blob], { type: contentType })

    const url = window.URL.createObjectURL(correctedBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()

    setTimeout(() => {
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    }, 100)
  } catch (error) {
    console.error('Erro ao realizar o download:', error)
    alert('Não foi possível baixar o arquivo. Tente novamente.')
  }
}
*/

async function openLink() {
  const fileUrl = checkStandNegotiation.value?.data?.files?.[0]

  if (!fileUrl) {
    console.warn('Nenhum arquivo disponível para download.')
    return
  }

  const link = document.createElement('a')
  link.href = fileUrl
  link.target = '_blank'
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<template>
  <Button @click="back" link icon="pi pi-arrow-left" label="Voltar" />

  <div v-if="!isPending">
    <div
      class="relative w-full mb-5 border-2 border-dashed h-[180px] card flex flex-col items-center justify-center mt-3"
      v-if="!src"
    >
      <FileUpload
        unstyled
        mode="basic"
        customUpload
        auto
        @select="onFileSelect"
        class="absolute opacity-0 inset-0 w-full h-full"
        pt:input:class="hidden"
      />

      <div class="flex flex-col items-center">
        <MageImageUploadIcon class="w-10 h-10 stroke-1" />
        <p>Clique aqui para tirar uma foto atual da execução</p>
      </div>
    </div>

    <div
      class="relative w-full mb-5 border-2 border-dashed h-[180px] flex flex-col items-center justify-center mt-3"
      v-else
    >
      <Button
        @click="handleDeleteImage"
        unstyled
        class="border p-2 rounded absolute right-1 top-1"
        label=" "
        icon="pi pi-times"
      />
      <img class="h-[160px] w-auto object-contain" alt="" :src="src" />
    </div>

    <div class="flex flex-col gap-4 lg:flex-row lg:gap-8 lg:mb-8">
      <FilterSelect
        :options="categoriesOptions"
        title="Categoria"
        placeholder="Selecione uma categoria"
        v-model="editNegotiationsBody.category"
        disabled
        class="!mb-0"
      />

      <FilterSelect
        v-model="editNegotiationsBody.storeId"
        :options="storeOptions"
        title="Loja"
        placeholder="Selecione uma loja"
        disabled
        class="!mb-0"
      />
    </div>

    <Divider />

    <p class="font-bold text-center py-4">Fornecedor</p>
    <div class="w-full grid grid-cols-1 gap-y-5 lg:gap-x-5">
      <div
        v-for="(i, index) in 3"
        :key="i"
        class="w-full"
        :class="!editNegotiationsBody.supplier[index] && 'hidden'"
      >
        <div
          v-if="editNegotiationsBody.supplier[index]"
          class="w-full flex flex-row gap-5 border border-neutral-400 dark:border-neutral-600 p-4 rounded-lg items-start"
        >
          <FilterMultiselect
            v-model="editNegotiationsBody.supplier[index]"
            :options="supplierOptions"
            class="!mb-0 w-full"
            title="ID - Fornecedor"
            optionValue=""
            placeholder="Selecione o ID - fornecedora"
            disabled
          />

          <div class="flex gap-4 items-end w-full max-w-[49%]">
            <FilterMultiselect
              v-model="editNegotiationsBody.products[index]"
              :options="productsSupplier?.[index]"
              class="!mb-0 w-full"
              title="ID - Produto"
              placeholder="Selecione o ID - produto"
              :virtualScrollerOptions="{ itemSize: 40 }"
              optionValue=""
              disabled
            />
          </div>
        </div>
      </div>
    </div>

    <Divider />

    <div class="flex flex-col gap-8 lg:flex-row">
      <div class="flex flex-col w-full">
        <label class="mb-2" for="">Valor da Negociação</label>
        <InputNumber
          v-model:modelValue="editNegotiationsBody.value"
          mode="currency"
          currency="BRL"
          locale="pt-BR"
          placeholder="R$"
          disabled
        />
      </div>

      <div class="flex flex-col w-full">
        <label class="mb-2" for="">Data de Inicio e Fim da Montagem</label>

        <DatePicker
          v-model="editNegotiationsBody.assemblyPeriod"
          selectionMode="range"
          :manualInput="false"
          showIcon
          dateFormat="dd/mm/yy"
          fluid
          iconDisplay="input"
          placeholder="Selecione uma data inicial e final"
          input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
          showButtonBar
          disabled
        />
      </div>

      <div class="flex flex-col w-full">
        <label class="mb-2" for="">Data de Inicio e Fim da Negociação</label>

        <DatePicker
          v-model="editNegotiationsBody.negotiationPeriod"
          selectionMode="range"
          :manualInput="false"
          showIcon
          dateFormat="dd/mm/yy"
          fluid
          iconDisplay="input"
          placeholder="Selecione uma data inicial e final"
          input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
          showButtonBar
          disabled
        />
      </div>
    </div>

    <div class="mt-8 flex flex-col mb-8 gap-6 lg:mb-0 lg:items-end lg:gap-8 lg:flex-row">
      <FormInputText
        v-model="editNegotiationsBody.observation"
        class="w-full"
        label="Comentário"
        placeholder="Escreva aqui..."
        disabled
      />

      <div class="flex flex-col w-full max-w-[400px] overflow-hidden">
        <label class="mb-4" for="">Arquivo Anexado</label>

        <p
          v-if="checkStandNegotiation?.data?.files?.[0]"
          class="font-semibold cursor-pointer hover:text-primary-500 hover:underline"
          @click="openLink"
        >
          {{ fileName }}
        </p>
        <p v-else class="font-semibold">Nenhum arquivo anexado</p>
      </div>
    </div>

    <div>
      <FormInputText
        v-model="executionComment"
        class="w-full"
        label="Comentário"
        placeholder="Escreva aqui..."
      />
    </div>

    <div class="flex justify-between mt-11 gap-10">
      <Button
        class="h-12 w-full !text-neutral-600 !border-neutral-600"
        label="Cancelar"
        outlined
        rounded
      />

      <Button
        class="!border-2 h-12 w-full"
        fluid
        rounded
        label="Salvar"
        @click="handleExecuteNegotiation"
      />
    </div>
  </div>

  <div class="flex flex-col items-center mb-10" v-else>
    <AppLoading class="!w-[200px] !h-[200px]" />
    <p class="text-xl">Executando negociação...</p>
  </div>
</template>
