<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, type ComputedRef, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { NegotiationTradeHooks } from '@/app/trade/negotiation-center/infra/negotiation-physical-spaces-service'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import MageImageUploadIcon from '@/core/components/icons/mage-image-upload-icon.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

const { tradePoint, editNegotiation, editNegotiationId, tabValue } = storeToRefs(
  useNegotiationPhysicalSpacesModals()
)

const tradeNegotiationsParams = computed(() => {
  return tradePoint.value.tradeId || 0
})
const isCanceled = ref(false)

const { data: tradeNegotiations } =
  NegotiationTradeHooks.useGetNegotiatioByTradeId(tradeNegotiationsParams)

const { mutate: executeNegotiation } = NegotiationTradeHooks.useExecuteNegotiation()

const negotiationId = ref<number>()
const contractId = ref<number>()
const fileName = ref<string>()
const executionComment = ref<string>()

watch([tradeNegotiations, editNegotiationId], () => {
  setExistNegotiation()
})

function setExistNegotiation() {
  tradeNegotiations.value?.data.find((negotiation) => {
    if (editNegotiationId.value === negotiation.id) {
      editNegotiationsBody.value.observation = negotiation.observation
      editNegotiationsBody.value.supplier[0] = negotiation.supplier.group_1.map(({ id, name }) => {
        return { value: id, label: name }
      })
      editNegotiationsBody.value.supplier[1] = negotiation.supplier?.group_2?.map(
        ({ id, name }) => {
          return { value: id, label: name }
        }
      )
      editNegotiationsBody.value.supplier[2] = negotiation.supplier?.group_3?.map(
        ({ id, name }) => {
          return { value: id, label: name }
        }
      )
      editNegotiationsBody.value.products[0] = negotiation.products?.group_1.map(
        ({ product_client_id, name }) => {
          return { label: name, value: product_client_id }
        }
      )
      editNegotiationsBody.value.products[1] = negotiation?.products?.group_2?.map(
        ({ product_client_id, name }) => {
          return { label: name, value: product_client_id }
        }
      )
      editNegotiationsBody.value.products[2] = negotiation?.products?.group_3?.map(
        ({ product_client_id, name }) => {
          return { label: name, value: product_client_id }
        }
      )
      editNegotiationsBody.value.value = negotiation.value

      editNegotiationsBody.value.assemblyPeriod = negotiation?.initial_assembly_date
        ? [
            DateHelpers.isoToLocaleIso(negotiation.initial_assembly_date),
            DateHelpers.isoToLocaleIso(negotiation.final_assembly_date)
          ]
        : undefined

      editNegotiationsBody.value.negotiationPeriod = negotiation.initial_trading_date
        ? [
            DateHelpers.isoToLocaleIso(negotiation.initial_trading_date),
            DateHelpers.isoToLocaleIso(negotiation.trading_end_date)
          ]
        : undefined

      negotiationId.value = negotiation.id
      isCanceled.value = negotiation.is_canceled
      contractId.value = negotiation?.contract?.id
    }
  })
}

const route = useRoute()

watch(tradePoint, () => {
  selectedOptions.value = {
    ...tradePoint.value,
    classification: tradePoint.value.classification_id,
    storeId: Number(route.query.storeId)
  }
})

onMounted(() => {
  selectedOptions.value = {
    ...tradePoint.value,
    classification: tradePoint.value.classification_id,
    storeId: Number(route.query.storeId)
  }
  setExistNegotiation()
})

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

interface NegotiationBody {
  negotiationPeriod?: Date[]
  assemblyPeriod?: Date[]
  observation?: string
  value?: number
  products: Record<number, { value: string; label: string }[] | undefined>
  supplier: Record<number, { value: string; label: string }[] | undefined>
  tradeId?: number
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
  tradeId: tradePoint.value.tradeId
})

const selectedOptions = ref<{
  classification?: number
  category?: string
  keyId?: string
  storeId?: number
}>({
  classification: undefined,
  category: undefined,
  keyId: undefined,
  storeId: undefined
})

const productsSupplierParams = computed(() => {
  return {
    supplierIds: editNegotiationsBody?.value?.supplier[0]?.map(({ value }) => {
      return Number(value)
    })
  }
})

const productsSupplier2Params = computed(() => {
  return {
    supplierIds: editNegotiationsBody?.value?.supplier[1]?.map(({ value }) => {
      return Number(value)
    })
  }
})

const { data: productsSupplier2Options } =
  FilterHooks.tenant.useGetProductsSupplier(productsSupplier2Params)

const productsSupplier3Params = computed(() => {
  return {
    supplierIds: editNegotiationsBody?.value?.supplier[2]?.map(({ value }) => {
      return Number(value)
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

const { isTenant } = useVerifyUserGroup()
const { data: storeOptions } = FilterHooks.tenant.useGetStores(isTenant)
const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
const { data: classificationsOptions } = FilterHooks.tenant.useGetClassifications(isTenant)
const { data: keyIdsOptions } = FilterHooks.tenant.useGetKeyIds(isTenant)
const { data: supplierOptions } = FilterHooks.tenant.useGetSuppliers(isTenant)
const { data: productsSupplierOptions } =
  FilterHooks.tenant.useGetProductsSupplier(productsSupplierParams)

function handleDeleteImage() {
  src.value = null
  fileBody.value = undefined
}

function back() {
  editNegotiation.value = false
  editNegotiationId.value = undefined
  tabValue.value = '1'
}

function handleExecuteNegotiation() {
  if (!negotiationId.value || !fileBody.value) return

  executeNegotiation({
    negotiationId: negotiationId.value,
    execution_comment: executionComment.value,
    execution_image: fileBody.value
  })
}
</script>

<template>
  <Button @click="back" link icon="pi pi-arrow-left" label="Voltar" />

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
      title="Código do Módulo (identificação)"
      placeholder="Selecione um código"
      class="!mb-0"
      :options="keyIdsOptions"
      v-model="selectedOptions.keyId"
      disabled
    />
    <FilterSelect
      :options="categoriesOptions"
      title="Categoria"
      class="!mb-0"
      placeholder="Selecione uma categoria"
      v-model="selectedOptions.category"
      disabled
    />
    <FilterSelect
      :options="classificationsOptions"
      title="Classificação"
      class="!mb-0"
      placeholder="Selecione uma classificação"
      v-model="selectedOptions.classification"
      disabled
    />
    <FilterSelect
      v-model="selectedOptions.storeId"
      :options="storeOptions"
      title="Loja"
      class="!mb-0"
      placeholder="Selecione uma loja"
      disabled
    />
  </div>

  <Divider />

  <p class="font-bold text-center py-8">Fornecedor</p>
  <div class="grid grid-cols-2 gap-10 w-full">
    <div v-for="(i, index) in 3" :key="i">
      <div
        class="flex gap-5 border border-neutral-400 dark:border-neutral-600 p-4 rounded-lg w-full"
        v-if="editNegotiationsBody.supplier[index]"
      >
        <FilterMultiselect
          v-model="editNegotiationsBody.supplier[index]"
          :options="supplierOptions"
          class="!mb-0 !w-1/2 max-w-[300px]"
          title="ID - Fornecedor"
          placeholder="Selecione o ID - fornecedor"
          optionValue=""
          disabled
        />
        <FilterMultiselect
          v-model="editNegotiationsBody.products[index]"
          :options="productsSupplier?.[index]"
          class="!mb-0 !w-1/2 max-w-[300px]"
          title="ID - Produto"
          placeholder="Selecione o ID - produto"
          :virtualScrollerOptions="{ itemSize: 40 }"
          optionValue=""
          disabled
        />
      </div>
    </div>
  </div>

  <Divider />

  <div class="flex flex-col gap-8 lg:flex-row">
    <div class="flex flex-col w-full">
      <label for="">Valor da Negociação</label>
      <InputNumber
        v-model:modelValue="editNegotiationsBody.value"
        mode="currency"
        currency="BRL"
        locale="pt-BR"
        placeholder="R$"
        disabled
      />
    </div>

    <div class="w-full">
      <label for="">Data de Inicio e Fim da Montagem</label>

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

    <div class="w-full">
      <label for="">Data de Inicio e Fim da Negociação</label>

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

  <div class="mt-8 flex flex-col items-start gap-6 lg:gap-8 lg:flex-row">
    <FormInputText
      v-model="editNegotiationsBody.observation"
      class="w-full"
      label="Observações"
      placeholder="Escreva aqui..."
      disabled
    />
    <div class="flex flex-col w-full max-w-[400px]">
      <label class="mb-0 lg:mb-4" for="">Arquivo Anexado</label>

      <p class="font-semibold">{{ fileName || 'Arquivo não anexado' }}</p>
    </div>
  </div>

  <div>
    <FormInputText
      v-model="executionComment"
      class="w-full mt-5"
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
</template>
