<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, type ComputedRef, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import { ContractHooks } from '@/app/trade/contracts-and-management/model/hooks/contracts-management-hooks'
import { CheckStandHooks } from '@/app/trade/negotiation-center/infra/check-stand-service'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useCheckStandStore } from '@/core/stores/check-stand-store'

const router = useRouter()
const {
  editNegotiation,
  editNegotiationId,
  tabValue,
  shelfId,
  miniShelfId,
  duplicateNegotiationModal,
  duplicateNegotiationBody
} = storeToRefs(useCheckStandStore())
const { data: me } = useGetMe()

const params = computed(() => {
  return editNegotiationId.value
})

const { data: checkStandNegotiation, refetch } = CheckStandHooks.useGetNegotiationById(params)
const { mutateAsync: deleteNegotiation } = CheckStandHooks.useDeleteNegotiation()
const { mutateAsync: updateNegotiation } = CheckStandHooks.useUpdateNegotiation()

watch(checkStandNegotiation, () => {
  setExistingNegotiation()
  setDuplicateNegotiationBody()
})

onMounted(() => {
  setExistingNegotiation()
  setDuplicateNegotiationBody()
})

function setExistingNegotiation() {
  if (!checkStandNegotiation.value?.data) return
  const negotiation = checkStandNegotiation.value.data

  editNegotiationsBody.value.assemblyPeriod = negotiation.start_execution_date
    ? [
        DateHelpers.isoToLocaleIso(negotiation.start_execution_date),
        DateHelpers.isoToLocaleIso(negotiation.end_execution_date)
      ]
    : undefined

  editNegotiationsBody.value.negotiationPeriod = negotiation.start_negotiation_date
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
}

function setDuplicateNegotiationBody() {
  const supplierGroup1 = editNegotiationsBody.value.supplier[0]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const supplierGroup2 = editNegotiationsBody.value.supplier[1]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const supplierGroup3 = editNegotiationsBody.value.supplier[2]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const productsGroup1 = editNegotiationsBody.value.products[0]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const productsGroup2 = editNegotiationsBody.value.products[1]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const productsGroup3 = editNegotiationsBody.value.products[2]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  if (
    !editNegotiationsBody.value.value ||
    !editNegotiationsBody.value.category ||
    !editNegotiationsBody.value.storeId ||
    !supplierGroup1 ||
    !shelfId.value ||
    !miniShelfId.value
  )
    return

  duplicateNegotiationBody.value = {
    start_negotiation_date: '',
    end_negotiation_date: '',
    shelf_id: shelfId.value,
    observations: editNegotiationsBody.value.observation,
    value: editNegotiationsBody.value.value,
    category: editNegotiationsBody.value.category,
    mini_shelf_id: miniShelfId.value,
    store_id: editNegotiationsBody.value.storeId,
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
    file_path: checkStandNegotiation.value?.data?.files?.[0]
  }
}

const { mutateAsync: createContract } = ContractHooks.tenant.useCreateContract()

const negotiationId = ref<number>()
const contractId = ref<number>()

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

const menu = ref()
const items = ref([
  {
    label: 'Excluir',
    icon: 'pi pi-refresh',
    command: () => {
      handleDeleteNegotiation()
    }
  },
  {
    label: 'Compartilhar',
    icon: 'pi pi-refresh'
  },
  {
    label: 'Gerar Contrato',
    icon: 'pi pi-refresh',
    command: () => {
      handleCreateNegotiationContract()
    },
    visible: computed(() => {
      return !contractId.value
    })
  },
  {
    label: 'Editar Contrato',
    icon: 'pi pi-refresh',
    command: () => {
      router.push(`/trade/contrato/${contractId.value}`)
    },
    visible: computed(() => {
      return !!contractId.value
    })
  },
  {
    label: 'Visualizar Contrato',
    icon: 'pi pi-refresh',
    command: () => {
      router.push(`/trade/contrato/${contractId.value}`)
    },
    visible: computed(() => {
      return !!contractId.value
    })
  }
])

async function handleDeleteNegotiation() {
  if (!negotiationId.value) return
  await deleteNegotiation(negotiationId.value)
  editNegotiation.value = false
  editNegotiationId.value = undefined
  tabValue.value = '1'
}

async function handleCreateNegotiationContract() {
  await createContract({
    buyer: me.value?.name,
    contract: '<p>Digite seu novo contrato</p>',
    name: 'Novo contrato de Check Stand',
    is_pdf: false,
    type: 'text',
    negotiation_id: negotiationId.value,
    negotiation_type: 'check_stand'
  })
  refetch()
}

const toggle = (event: MouseEvent) => {
  menu.value.toggle(event)
}

function back() {
  editNegotiation.value = false
  editNegotiationId.value = undefined
  tabValue.value = '1'
}

async function handleEditNegotiation() {
  const start_execution_date = DateHelpers.localeToIsoDateString(
    editNegotiationsBody.value.assemblyPeriod?.[0]
  )
  const end_execution_date = DateHelpers.localeToIsoDateString(
    editNegotiationsBody.value.assemblyPeriod?.[1]
  )
  const start_negotiation_date = DateHelpers.localeToIsoDateString(
    editNegotiationsBody.value.negotiationPeriod?.[0]
  )
  const end_negotiation_date = DateHelpers.localeToIsoDateString(
    editNegotiationsBody.value.negotiationPeriod?.[1]
  )

  const supplierGroup1 = editNegotiationsBody.value.supplier[0]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const supplierGroup2 = editNegotiationsBody.value?.supplier[1]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const supplierGroup3 = editNegotiationsBody.value?.supplier[3]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const productsGroup1 = editNegotiationsBody.value.products[0]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const productsGroup2 = editNegotiationsBody.value.products[1]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  const productsGroup3 = editNegotiationsBody.value.products[2]?.map(({ value, label }) => {
    return { value: `${value}`, label }
  })

  if (
    !start_negotiation_date ||
    !end_negotiation_date ||
    !editNegotiationsBody.value.value ||
    !editNegotiationsBody.value.category ||
    !editNegotiationsBody.value.storeId ||
    !supplierGroup1 ||
    !shelfId.value ||
    !miniShelfId.value
  )
    return

  await updateNegotiation({
    start_execution_date,
    end_execution_date,
    start_negotiation_date,
    shelf_id: shelfId.value,
    end_negotiation_date,
    observations: editNegotiationsBody.value.observation,
    value: editNegotiationsBody.value.value,
    category: editNegotiationsBody.value.category,
    mini_shelf_id: miniShelfId.value,
    store_id: editNegotiationsBody.value.storeId,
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
    image: fileBody.value!,
    negotiation_id: negotiationId.value!
  })
}

async function handleDuplicateNegotiation() {
  duplicateNegotiationModal.value = true
}

const groupQuantity = ref(1)

function addSupplierGroup() {
  if (!editNegotiationsBody.value?.supplier[1] && editNegotiationsBody.value?.supplier) {
    editNegotiationsBody.value.supplier[1] = []
    editNegotiationsBody.value.products[1] = []
    groupQuantity.value = 2
    return
  }

  if (!editNegotiationsBody.value?.supplier[2] && editNegotiationsBody.value?.supplier) {
    editNegotiationsBody.value.supplier[2] = []
    editNegotiationsBody.value.products[2] = []
    groupQuantity.value = 3
  }
}

function removeSupplierGroup() {
  if (editNegotiationsBody.value?.supplier[2] && editNegotiationsBody.value?.supplier) {
    editNegotiationsBody.value.supplier[2] = undefined
    editNegotiationsBody.value.products[2] = undefined
    groupQuantity.value = 2
    return
  }

  if (editNegotiationsBody.value?.supplier[1] && editNegotiationsBody.value?.supplier) {
    editNegotiationsBody.value.supplier[1] = undefined
    editNegotiationsBody.value.products[1] = undefined
    groupQuantity.value = 1
  }
}
</script>

<template>
  <Button @click="back" link icon="pi pi-arrow-left" label="Voltar" />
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

  <p class="font-bold text-center py-8">Fornecedor</p>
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
          placeholder="Selecione o ID - fornecedor"
          requried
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
      v-if="groupQuantity !== 3 || !editNegotiationsBody.supplier[2]"
    />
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
      />
    </div>
  </div>

  <div class="mt-8 flex flex-col mb-8 gap-6 lg:mb-0 lg:items-end lg:gap-8 lg:flex-row">
    <FormInputText
      v-model="editNegotiationsBody.observation"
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

  <div class="flex justify-between mt-11">
    <Button
      class="h-12 w-full max-w-[230px] !text-neutral-600 !border-neutral-600 !border-2"
      label="Mais Ações"
      outlined
      rounded
      icon="pi pi-arrow-up"
      icon-pos="right"
      @click="(e) => toggle(e)"
    />
    <Menu ref="menu" :model="items as any" :popup="true" />

    <div class="flex gap-8 w-fit">
      <Button
        class="!border-2 h-12 w-full min-w-[230px] max-w-[230px]"
        fluid
        rounded
        outlined
        label="Duplicar"
        @click="handleDuplicateNegotiation"
      />
      <Button
        class="h-12 w-full max-w-[230px] min-w-[230px]"
        fluid
        label="Salvar"
        rounded
        @click="handleEditNegotiation"
      />
    </div>
  </div>
</template>
