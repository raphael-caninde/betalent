<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import MultiSelect from 'primevue/multiselect'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { NegotiationTradeHooks } from '@/app/trade/negotiation-center/infra/negotiation-physical-spaces-service'
import { useGetOpportunities } from '@/app/trade/negotiation-center/model/hooks/use-get-opportunities'
import { useProductsSupplier } from '@/app/trade/negotiation-center/model/hooks/use-product-supplier'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

import { useWebjasperToast } from '../../../../../../../core/infra/helpers/toast'

const { tradePoint, createNegotiationModal } = storeToRefs(useNegotiationPhysicalSpacesModals())
const { mutateAsync: createNegotiation } = NegotiationTradeHooks.useCreateNegotiation()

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
})

const isDatePickerOpen = ref(false)
const hasFetchedDates = ref(false)

const negotiationDatesParams = computed(() => ({
  tradeId:
    isDatePickerOpen.value && !hasFetchedDates.value && tradePoint.value?.tradeId
      ? tradePoint.value.tradeId
      : undefined
}))

const { data: allDatesNegotiations } =
  NegotiationTradeHooks.useGetAllDatesNegotiations(negotiationDatesParams)

const handleDatePickerOpen = () => {
  isDatePickerOpen.value = true
}

function dateRange(start: Date, end: Date) {
  const dates = []
  const current = new Date(start)

  while (current <= end) {
    dates.push(new Date(current))
    current.setDate(current.getDate() + 1)
  }

  return dates
}

const disabledDates = computed<Date[]>(() => {
  if (!allDatesNegotiations.value?.data) return []

  const result = allDatesNegotiations.value.data.map((negotiation: any) => {
    const start = DateHelpers.isoToLocaleIso(negotiation.initial_trading_date)
    const end = DateHelpers.isoToLocaleIso(negotiation.trading_end_date)

    // mock
    // const start = new Date('2025-05-17')
    // const end = new Date('2025-05-20')
    return dateRange(start, end)
  })

  return result.flat()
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

interface CreateNegotiationBody {
  negotiationPeriod?: Date[]
  assemblyPeriod?: Date[]
  observation?: string
  value?: number
  products: Record<number, { value: number; label: string }[] | undefined>
  supplier: Record<number, { value: number; label: string }[] | undefined>
  tradeId?: number
}

const createNegotiationBody = ref<CreateNegotiationBody>({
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

const { isTenant } = useVerifyUserGroup()
const { data: storeOptions } = FilterHooks.tenant.useGetStores(isTenant)
const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
const { data: classificationsOptions } = FilterHooks.tenant.useGetClassifications(isTenant)
const { data: keyIdsOptions } = FilterHooks.tenant.useGetKeyIds(isTenant)
const { data: supplierOptions } = FilterHooks.tenant.useGetSuppliers(isTenant)
const { warning } = useWebjasperToast()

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
  const supplierGroup2 = createNegotiationBody.value.supplier[1]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })
  const supplierGroup3 = createNegotiationBody.value.supplier[2]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const productsGroup1 = createNegotiationBody.value.products[0]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })
  const productsGroup2 = createNegotiationBody.value.products[1]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })
  const productsGroup3 = createNegotiationBody.value.products[2]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  if (
    !initial_trading_date ||
    !trading_end_date ||
    !createNegotiationBody.value.value ||
    !tradePoint.value.tradeId ||
    !supplierGroup1
  ) {
    const missingFields = [
      (!initial_trading_date || !trading_end_date) && 'Data de Inicio e Fim da Negociação',
      !createNegotiationBody.value.value && 'Valor da negociação',
      supplierGroup1?.length === 0 && 'ID - Fornecedor'
    ]
      .filter(Boolean)
      .join(', ')

    return warning(`Preencha os seguintes campos obrigatórios: ${missingFields}`)
  }

  await createNegotiation({
    initial_assembly_date,
    final_assembly_date,
    initial_trading_date,
    trading_end_date,
    observation: createNegotiationBody.value.observation,
    value: createNegotiationBody.value.value,
    trade_id: tradePoint.value.tradeId,
    supplier: {
      group_1: supplierGroup1,
      group_2: supplierGroup2,
      group_3: supplierGroup3
    },
    products: {
      group_1: productsGroup1,
      group_2: productsGroup2,
      group_3: productsGroup3
    },
    image: fileBody.value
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
const products = createNegotiationBody.value?.products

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
  <TabPanel value="0">
    <div class="flex flex-col gap-4 lg:flex-row lg:gap-8 lg:mb-8">
      <FilterSelect
        title="Código do Módulo (identificação)"
        placeholder="Selecione um código"
        :options="keyIdsOptions"
        v-model="selectedOptions.keyId"
        disabled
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
      <FilterSelect
        v-model="selectedOptions.storeId"
        :options="storeOptions"
        title="Loja"
        placeholder="Selecione uma loja"
        disabled
        class="!mb-0"
      />
    </div>
    <Divider />

    <p class="font-bold text-center pb-8 pt-5">Fornecedor</p>
    <div class="w-full grid grid-cols-1 lg:grid-cols-1 gap-y-5">
      <div
        v-for="(i, index) in 3"
        :key="i"
        class="w-full"
        :class="!createNegotiationBody.supplier[index] && 'hidden'"
      >
        <div
          v-if="createNegotiationBody.supplier[index]"
          class="w-full flex flex-row gap-5 border border-neutral-400 dark:border-neutral-600 p-4 rounded-lg items-start"
        >
          <div class="flex flex-col gap-2 w-full max-w-[49%]">
            <label for="ID - Fornecedor">ID - Fornecedor</label>
            <MultiSelect
              title="ID - Fornecedor"
              v-model="createNegotiationBody.supplier[index]"
              :options="supplierOptions"
              optionLabel="label"
              optionValue=""
              :filter="true"
              :virtualScrollerOptions="{ itemSize: 40 }"
              placeholder="Selecione o fornecedor"
              required
            />
          </div>
          <div class="flex flex-col gap-2 w-full max-w-[49%]">
            <label for="ID - Produto">ID - Produto</label>
            <div class="flex gap-2 items-end">
              <MultiSelect
                v-model="createNegotiationBody.products[index]"
                :options="productsSupplier?.[index]"
                optionLabel="label"
                optionValue=""
                :filter="true"
                :virtualScrollerOptions="{ itemSize: 40 }"
                placeholder="Selecione o Produto"
                required
                class="w-full"
              />
              <Button
                class="!bg-transparent !min-w-10 !min-h-10 !text-red-500 !border-red-500"
                icon="pi pi-trash"
                rounded
                @click="removeSupplierGroup"
              />
            </div>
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
          class="mt-2"
        />
        <div class="flex text-neutral-500 text-xs gap-1 mt-2 pl-4">
          <i class="pi pi-exclamation-circle !text-xs" />
          <p>Obrigatório</p>
        </div>
      </div>

      <div class="w-full flex flex-col">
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
          class="mt-2"
          :disabledDates="disabledDates"
          @show="handleDatePickerOpen"
        />

        <div class="flex text-neutral-500 text-xs gap-1 mt-2 pl-4">
          <i class="pi pi-exclamation-circle !text-xs" />
          <p>Obrigatório</p>
        </div>
      </div>

      <div class="w-full gap-2 flex flex-col">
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
    </div>

    <div class="mt-8 flex flex-col items-end gap-6 lg:gap-8 lg:flex-row">
      <FormInputText
        v-model="createNegotiationBody.observation"
        class="w-full"
        label="Observações"
        placeholder="Escreva aqui..."
      />

      <div class="w-full h-full flex flex-col mb-4">
        <div
          class="relative w-full h-full card flex flex-col items-center justify-center"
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
        @click="createNegotiationModal = false"
      />
      <Button class="w-full h-12" label="Cadastrar" rounded @click="handleCreateNegotiation" />
    </div>
  </TabPanel>
</template>
