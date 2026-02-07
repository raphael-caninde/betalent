<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, type ComputedRef, ref } from 'vue'

import { CheckStandHooks } from '@/app/trade/negotiation-center/infra/check-stand-service'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useCheckStandStore } from '@/core/stores/check-stand-store'

const { miniShelfId, selectedShelvesIds } = storeToRefs(useCheckStandStore())

const { mutateAsync: createNegotiation } = CheckStandHooks.useCreateNegotiation()

const isDatePickerOpen = ref(false)
const hasFetchedDates = ref(false)

const negotiationDatesParams = computed(() => ({
  storeId:
    isDatePickerOpen.value && !hasFetchedDates.value && createNegotiationBody.value.storeId
      ? createNegotiationBody.value.storeId
      : undefined,
  miniShelfId:
    isDatePickerOpen.value && !hasFetchedDates.value && miniShelfId.value
      ? miniShelfId.value
      : undefined
}))

const { data: allDatesNegotiations } =
  CheckStandHooks.useGetAllStoresAndMiniShelfNegotiations(negotiationDatesParams)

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
  if (!miniShelfId.value) return []
  const result: Date[] = []
  allDatesNegotiations.value.data

    .filter((negotiation: any) => negotiation.mini_shelf_id === miniShelfId.value)
    .forEach((negotiation: any) => {
      const start = new Date(DateHelpers.isoToLocaleIso(negotiation.start_negotiation_date))
      const end = new Date(DateHelpers.isoToLocaleIso(negotiation.end_negotiation_date))
      result.push(...dateRange(start, end))
    })

  return result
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
  category?: string
  storeId?: number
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
  category: undefined,
  storeId: undefined
})

const { isTenant } = useVerifyUserGroup()
const { data: storeOptions } = FilterHooks.tenant.useGetStores(isTenant)
const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
const { data: supplierOptions, isLoading: isLoadingSupplierOptions } =
  FilterHooks.tenant.useGetSuppliers(isTenant)

async function handleCreateNegotiation() {
  const start_execution_date = DateHelpers.localeToIsoDateString(
    createNegotiationBody.value.assemblyPeriod?.[0]
  )
  const end_execution_date = DateHelpers.localeToIsoDateString(
    createNegotiationBody.value.assemblyPeriod?.[1]
  )
  const start_negotiation_date = DateHelpers.localeToIsoDateString(
    createNegotiationBody.value.negotiationPeriod?.[0]
  )
  const end_negotiation_date = DateHelpers.localeToIsoDateString(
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
    !start_negotiation_date ||
    !end_negotiation_date ||
    !createNegotiationBody.value.value ||
    !createNegotiationBody.value.category ||
    !createNegotiationBody.value.storeId ||
    !supplierGroup1 ||
    !selectedShelvesIds.value?.length
  )
    return

  if (selectedShelvesIds.value.length) {
    await Promise.all(
      selectedShelvesIds.value.map(async (selectShelfId) => {
        await createNegotiation({
          start_execution_date,
          end_execution_date,
          start_negotiation_date,
          shelf_id: selectShelfId,
          end_negotiation_date,
          observations: createNegotiationBody.value.observation,
          value: Number(createNegotiationBody.value.value),
          category: String(createNegotiationBody.value.category),
          mini_shelf_id: Number(miniShelfId.value),
          store_id: Number(createNegotiationBody.value.storeId),
          supplier: {
            group_1: supplierGroup1,
            group_2: supplierGroup2,
            group_3: supplierGroup3
          },
          product: {
            group_1: productsGroup1,
            group_2: productsGroup2,
            group_3: productsGroup3
          },
          image: fileBody.value
        })
      })
    )
  }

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
    category: undefined,
    storeId: undefined
  }
  fileBody.value = undefined
  src.value = null
}

const productsSupplierParams = computed(() => {
  return {
    supplierIds: createNegotiationBody?.value?.supplier[0]?.map(({ value }) => {
      return value
    })
  }
})

const { data: productsSupplierOptions } =
  FilterHooks.tenant.useGetProductsSupplier(productsSupplierParams)

const productsSupplier2Params = computed(() => {
  return {
    supplierIds: createNegotiationBody?.value?.supplier[1]?.map(({ value }) => {
      return value
    })
  }
})

const { data: productsSupplier2Options } =
  FilterHooks.tenant.useGetProductsSupplier(productsSupplier2Params)

const productsSupplier3Params = computed(() => {
  return {
    supplierIds: createNegotiationBody?.value?.supplier[2]?.map(({ value }) => {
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

const groupQuantity = ref(1)

function addSupplierGroup() {
  if (!createNegotiationBody.value?.supplier[1] && createNegotiationBody.value?.supplier) {
    createNegotiationBody.value.supplier[1] = []
    createNegotiationBody.value.products[1] = []
    groupQuantity.value = 2
    return
  }

  if (!createNegotiationBody.value?.supplier[2] && createNegotiationBody.value?.supplier) {
    createNegotiationBody.value.supplier[2] = []
    createNegotiationBody.value.products[2] = []
    groupQuantity.value = 3
  }
}

function removeSupplierGroup() {
  if (createNegotiationBody.value?.supplier[2] && createNegotiationBody.value?.supplier) {
    createNegotiationBody.value.supplier[2] = undefined
    createNegotiationBody.value.products[2] = undefined
    groupQuantity.value = 2
    return
  }

  if (createNegotiationBody.value?.supplier[1] && createNegotiationBody.value?.supplier) {
    createNegotiationBody.value.supplier[1] = undefined
    createNegotiationBody.value.products[1] = undefined
    groupQuantity.value = 1
  }
}
</script>

<template>
  <TabPanel value="0">
    <div class="flex flex-col gap-4 lg:flex-row lg:gap-8 lg:mb-8">
      <FilterSelect
        :options="categoriesOptions"
        title="Categoria"
        placeholder="Selecione uma categoria"
        v-model="createNegotiationBody.category"
        required
        class="!mb-0"
      />
      <FilterSelect
        v-model="createNegotiationBody.storeId"
        :options="storeOptions"
        title="Loja"
        placeholder="Selecione uma loja"
        required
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
        :class="!createNegotiationBody.supplier[index] && 'hidden'"
      >
        <div
          v-if="createNegotiationBody.supplier[index]"
          class="w-full flex flex-row gap-5 border border-neutral-400 dark:border-neutral-600 p-4 rounded-lg items-start"
        >
          <FilterMultiselect
            v-model="createNegotiationBody.supplier[index]"
            :options="supplierOptions"
            class="!mb-0 w-full"
            title="ID - Fornecedor"
            optionValue=""
            :virtualScrollerOptions="{ itemSize: 40 }"
            :isLoading="isLoadingSupplierOptions"
            placeholder="Selecione o ID - fornecedor"
            required
          />

          <div class="flex gap-4 items-end w-full max-w-[49%]">
            <FilterMultiselect
              v-model="createNegotiationBody.products[index]"
              :options="productsSupplier?.[index]"
              class="!mb-0 w-full"
              title="ID - Produto"
              placeholder="Selecione o ID - produto"
              :virtualScrollerOptions="{ itemSize: 40 }"
              optionValue=""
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
          required
        />
        <div class="flex text-neutral-500 text-xs gap-1 mt-2 pl-4">
          <i class="pi pi-exclamation-circle !text-xs" />
          <p>Obrigatório</p>
        </div>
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
          required
          :disabledDates="disabledDates"
          @show="handleDatePickerOpen"
        />
        <div class="flex text-neutral-500 text-xs gap-1 mt-2 pl-4">
          <i class="pi pi-exclamation-circle !text-xs" />
          <p>Obrigatório</p>
        </div>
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
            icon-class="my-auto mr-1"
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
      <Button class="w-full h-12" label="Cancelar" severity="contrast" rounded />
      <Button class="w-full h-12" label="Cadastrar" rounded @click="handleCreateNegotiation" />
    </div>
  </TabPanel>
</template>
