<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'

import { BatchNegotiationHooks } from '@/app/trade/negotiation-center/infra/negotiation-physical-spaces-service'
import { useGetOpportunities } from '@/app/trade/negotiation-center/model/hooks/use-get-opportunities'
import { useProductsSupplier } from '@/app/trade/negotiation-center/model/hooks/use-product-supplier'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

const { tradePoint, createBatchNegotiationModal } = storeToRefs(
  useNegotiationPhysicalSpacesModals()
)
const { mutateAsync: createNegotiation } = BatchNegotiationHooks.useCreateNegotiation()

const selectedOptions = ref<{
  classification?: number
  category?: string
  keyId?: string
  storeIds?: number[]
}>({
  classification: undefined,
  category: undefined,
  keyId: undefined,
  storeIds: undefined
})

const batchNegotiationOptionsParams = computed(() => {
  return selectedOptions.value.keyId
})

const { data: batchNegotiationOptions } = BatchNegotiationHooks.useGetBatchNegotiationOptions(
  batchNegotiationOptionsParams
)

const storeOptions = ref()
watch(batchNegotiationOptions, () => {
  if (!batchNegotiationOptions.value) return

  const batchNegotiationOptionsData = batchNegotiationOptions.value.data

  storeOptions.value = batchNegotiationOptionsData.stores.map(({ id, name }) => {
    return { value: id, label: name }
  })
  selectedOptions.value.category = batchNegotiationOptionsData.category
  selectedOptions.value.classification = batchNegotiationOptionsData.classification.id
  selectedOptions.value.storeIds = batchNegotiationOptionsData.stores.map(({ id }) => {
    return id
  })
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

export interface CreateBatchNegotiationBody {
  negotiationPeriod?: Date[]
  assemblyPeriod?: Date[]
  observation?: string
  value?: number
  products: Record<number, { value: number; label: string }[] | undefined>
  supplier: Record<number, { value: number; label: string }[] | undefined>
  tradeId?: number
}

const createNegotiationBody = ref<CreateBatchNegotiationBody>({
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

const { isTenant } = useVerifyUserGroup()
const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
const { data: classificationsOptions } = FilterHooks.tenant.useGetClassifications(isTenant)
const { data: keyIdsOptions } = FilterHooks.tenant.useGetKeyIds(isTenant)
const { data: supplierOptions } = FilterHooks.tenant.useGetSuppliers(isTenant)

async function handleCreateNegotiation() {
  const initial_assembly_date = DateHelpers.localeToIsoDateString(
    createNegotiationBody.value.assemblyPeriod?.[0]
  )
  const final_assembly_date = DateHelpers.localeToIsoDateString(
    createNegotiationBody.value.assemblyPeriod?.[1]
  )
  const initial_trading_date = DateHelpers.localeToIsoDateString(
    createNegotiationBody.value.negotiationPeriod?.[0]
  )
  const trading_end_date = DateHelpers.localeToIsoDateString(
    createNegotiationBody.value.negotiationPeriod?.[1]
  )

  const supplierGroup1 = createNegotiationBody.value.supplier[0]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const productsGroup1 = createNegotiationBody.value.products[0]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  if (
    !initial_trading_date ||
    !trading_end_date ||
    !createNegotiationBody.value.value ||
    !supplierGroup1 ||
    !selectedOptions.value.keyId ||
    !selectedOptions.value.storeIds
  )
    return

  await createNegotiation({
    initial_assembly_date,
    final_assembly_date,
    initial_trading_date,
    trading_end_date,
    observation: createNegotiationBody.value.observation,
    value: createNegotiationBody.value.value,
    key_id: selectedOptions.value.keyId,
    stores: selectedOptions.value.storeIds,
    supplier: {
      group_1: supplierGroup1
    },
    products: {
      group_1: productsGroup1
    },
    image: fileBody.value!
  })

  createNegotiationBody.value = {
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
  }
  selectedOptions.value = {
    category: undefined,
    classification: undefined,
    keyId: undefined,
    storeIds: undefined
  }
  fileBody.value = undefined
  src.value = null
}

const params = computed(() => {
  return {
    perPage: 'all'
  }
})

const { data: opportunities } = useGetOpportunities(params)

watch(
  [opportunities, selectedOptions],
  () => {
    if (!opportunities) return
    const initialValue = opportunities.value?.data.find(({ id }) => {
      return Number(id) === selectedOptions.value.classification
    })

    createNegotiationBody.value.value = initialValue?.value
  },
  { deep: true }
)

const groupQuantity = ref(1)

const suppliers = createNegotiationBody.value?.supplier
const products = createNegotiationBody.value.products

const productsSupplier = useProductsSupplier(suppliers)

function addSupplierGroup() {
  if (!suppliers[1]) {
    suppliers[1] = []
    products[1] = []
    groupQuantity.value = 2
    return
  }

  if (!suppliers[2]) {
    suppliers[2] = []
    products[2] = []
    groupQuantity.value = 3
  }
}

function removeSupplierGroup() {
  if (suppliers[2]) {
    suppliers[2] = undefined
    products[2] = undefined
    groupQuantity.value = 2
    return
  }

  if (suppliers[1]) {
    suppliers[1] = undefined
    products[1] = undefined
    groupQuantity.value = 1
  }
}
</script>

<template>
  <div class="flex flex-col gap-4 lg:flex-row lg:gap-8 lg:mb-8">
    <FilterSelect
      title="Código do Módulo (identificação)"
      placeholder="Selecione um código"
      :options="keyIdsOptions"
      v-model="selectedOptions.keyId"
      class="!mb-0"
    />
    <FilterSelect
      :options="categoriesOptions"
      title="Categoria"
      placeholder="Selecione uma categoria"
      v-model="selectedOptions.category"
      disabled
      class="!mb-0"
    />
    <FilterSelect
      :options="classificationsOptions"
      title="Classificação"
      placeholder="Selecione uma classificação"
      v-model="selectedOptions.classification"
      disabled
      class="!mb-0"
    />
    <FilterMultiselect
      v-model="selectedOptions.storeIds"
      :options="storeOptions"
      title="Loja"
      placeholder="Selecione uma loja"
      class="!mb-0"
    />
  </div>
  <Divider />

  <p class="font-bold text-center pb-8 pt-5">Fornecedor</p>
  <div class="w-full grid grid-cols-1 gap-y-5 lg:gap-x-5">
    <div
      v-for="(i, index) in 3"
      :key="i"
      class="w-full"
      :class="!createNegotiationBody.supplier[index] && 'hidden'"
    >
      <div
        v-if="createNegotiationBody.supplier[index]"
        class="w-full flex flex-row gap-5 border border-neutral-400 dark:border-neutral-600 p-4 rounded-lg"
      >
        <FilterMultiselect
          v-model="createNegotiationBody.supplier[index]"
          :options="supplierOptions"
          class="!mb-0 w-full max-w-[49%]"
          title="ID - Fornecedor"
          optionValue=""
          placeholder="Selecione o ID - fornecedor"
          :virtualScrollerOptions="{ itemSize: 40 }"
        />

        <div class="flex gap-4 items-end w-full max-w-[49%]">
          <FilterMultiselect
            v-model="createNegotiationBody.products[index]"
            :options="productsSupplier?.[index]"
            class="!mb-0 w-full"
            title="ID - Produto"
            placeholder="Selecione o ID - produto"
            optionValue=""
            :virtualScrollerOptions="{ itemSize: 40 }"
          />

          <Button
            class="!bg-transparent !min-w-10 !min-h-10 !text-red-500 !border-red-500 mb-1"
            icon="pi pi-trash"
            rounded
            @click="removeSupplierGroup"
          />
        </div>
      </div>
    </div>

    <Button
      class="!bg-neutral-100 !border !border-dashed !border-neutral-400 !py-5 !rounded-lg !text-primary-500"
      icon="pi pi-plus-circle"
      label="Adicionar"
      @click="addSupplierGroup"
      v-if="groupQuantity !== 3"
    />
  </div>

  <Divider />

  <div class="flex flex-col gap-8 lg:flex-row">
    <div class="flex flex-col w-full">
      <label for="">Valor da Negociação</label>
      <InputNumber
        v-model:modelValue="createNegotiationBody.value"
        mode="currency"
        currency="BRL"
        locale="pt-BR"
        placeholder="R$"
      />
    </div>

    <div class="w-full">
      <label for="">Data de Inicio e Fim da Montagem</label>

      <DatePicker
        v-model="createNegotiationBody.assemblyPeriod"
        selectionMode="range"
        :manualInput="false"
        showIcon
        dateFormat="dd/mm/yy"
        fluid
        iconDisplay="input"
        placeholder="Selecione uma data inicial e final"
        input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
        showButtonBar
      />
    </div>

    <div class="w-full">
      <label for="">Data de Inicio e Fim da Negociação</label>

      <DatePicker
        v-model="createNegotiationBody.negotiationPeriod"
        selectionMode="range"
        :manualInput="false"
        showIcon
        dateFormat="dd/mm/yy"
        fluid
        iconDisplay="input"
        placeholder="Selecione uma data inicial e final"
        input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
        showButtonBar
      />
    </div>
  </div>

  <div class="mt-8 flex flex-col items-start gap-6 lg:gap-8 lg:flex-row">
    <FormInputText
      v-model="createNegotiationBody.observation"
      class="w-full"
      label="Observações"
      placeholder="Escreva aqui..."
    />

    <div class="w-full flex flex-col items-start">
      <p>Arquivo Anexado</p>

      <div
        class="relative w-full h-full card flex flex-col items-center justify-center mt-3"
        v-if="!fileBody?.name"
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

        <Button
          unstyled
          label="Anexar Arquivo"
          icon="pi pi-file-arrow-up"
          type="submit"
          class="font-medium rounded-full w-full h-12 lg:h-10 text-neutral-500 border-[1px] border-neutral-400 dark:border-neutral-500 md:text-nowrap"
        />
      </div>
      <div class="flex w-full pr-8 h-10 items-center font-semibold relative" v-else>
        <p>{{ fileBody.name }}</p>

        <Button
          class="absolute right-0"
          unstyled
          icon="pi pi-times"
          @click="fileBody = undefined"
        />
      </div>
    </div>
  </div>

  <div class="flex gap-10 mt-11">
    <Button
      class="w-full h-12"
      label="Cancelar"
      severity="contrast"
      rounded
      @click="createBatchNegotiationModal = false"
    />
    <Button class="w-full h-12" label="Cadastrar" rounded @click="handleCreateNegotiation" />
  </div>
</template>
