<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, type ComputedRef, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import { ContractHooks } from '@/app/trade/contracts-and-management/model/hooks/contracts-management-hooks'
import { NegotiationTradeHooks } from '@/app/trade/negotiation-center/infra/negotiation-physical-spaces-service'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

const router = useRouter()

const {
  tradePoint,
  editNegotiation,
  editNegotiationId,
  tabValue,
  duplicateNegotiationModal,
  duplicateNegotiation
} = storeToRefs(useNegotiationPhysicalSpacesModals())
const { data: me } = useGetMe()

const { mutateAsync: updateNegotiation } = NegotiationTradeHooks.useUpdateNegotiation()
const { mutateAsync: updateStatusNegotiation } = NegotiationTradeHooks.useUpdateStatusNegotiation()
const { mutateAsync: deleteNegotiation } = NegotiationTradeHooks.useDelete()

const { mutateAsync: createContract } = ContractHooks.tenant.useCreateContract()

const tradeNegotiationsParams = computed(() => {
  return tradePoint.value.tradeId || 0
})
const isCanceled = ref(false)

const { data: tradeNegotiations } =
  NegotiationTradeHooks.useGetNegotiatioByTradeId(tradeNegotiationsParams)

const negotiationId = ref<number>()
const contractId = ref<number>()

watch([editNegotiationId, tradeNegotiations], () => {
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
      editNegotiationsBody.value.products[0] = negotiation.products?.group_1?.map(
        ({ product_client_id, name }) => {
          return { label: name, value: product_client_id }
        }
      )
      editNegotiationsBody.value.products[1] = negotiation.products?.group_2?.map(
        ({ product_client_id, name }) => {
          return { label: name, value: product_client_id }
        }
      )
      editNegotiationsBody.value.products[2] = negotiation.products?.group_2?.map(
        ({ product_client_id, name }) => {
          return { label: name, value: product_client_id }
        }
      )
      editNegotiationsBody.value.value = negotiation.value

      editNegotiationsBody.value.assemblyPeriod = negotiation?.initial_assembly_date
        ? [
            DateHelpers.isoToLocaleIso(negotiation?.initial_assembly_date),
            DateHelpers.isoToLocaleIso(negotiation?.final_assembly_date)
          ]
        : undefined

      editNegotiationsBody.value.negotiationPeriod = negotiation?.initial_trading_date
        ? [
            DateHelpers.isoToLocaleIso(negotiation?.initial_trading_date),
            DateHelpers.isoToLocaleIso(negotiation?.trading_end_date)
          ]
        : undefined

      negotiationId.value = negotiation.id
      isCanceled.value = negotiation.is_canceled
      contractId.value = negotiation?.contract?.id

      duplicateNegotiation.value = {
        observation: negotiation.observation,
        tradeId: negotiation.trade_id,
        value: negotiation.value,
        supplier: {
          group_1: negotiation.supplier.group_1,
          group_2: negotiation.supplier?.group_2,
          group_3: negotiation.supplier?.group_3
        },
        products: {
          group_1: negotiation.products?.group_1,
          group_2: negotiation.products?.group_2,
          group_3: negotiation.products?.group_3
        }
      }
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

const { isTenant } = useVerifyUserGroup()
const { data: storeOptions } = FilterHooks.tenant.useGetStores(isTenant)
const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
const { data: classificationsOptions } = FilterHooks.tenant.useGetClassifications(isTenant)
const { data: keyIdsOptions } = FilterHooks.tenant.useGetKeyIds(isTenant)
const { data: supplierOptions, isLoading: isLoadingSupplierOptions } =
  FilterHooks.tenant.useGetSuppliers(isTenant)

const productsSupplierParams = computed(() => {
  return {
    supplierIds: editNegotiationsBody?.value?.supplier[0]?.map(({ value }) => {
      return Number(value)
    })
  }
})

const { data: productsSupplierOptions } =
  FilterHooks.tenant.useGetProductsSupplier(productsSupplierParams)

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

async function handleUpdateNegotiation() {
  const initial_assembly_date = DateHelpers.localeToIsoDateString(
    editNegotiationsBody.value.assemblyPeriod?.[0]
  )
  const final_assembly_date = DateHelpers.localeToIsoDateString(
    editNegotiationsBody.value.assemblyPeriod?.[1]
  )
  const initial_trading_date = DateHelpers.localeToIsoDateString(
    editNegotiationsBody.value.negotiationPeriod?.[0]
  )
  const trading_end_date = DateHelpers.localeToIsoDateString(
    editNegotiationsBody.value.negotiationPeriod?.[1]
  )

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
    !initial_trading_date ||
    !trading_end_date ||
    !editNegotiationsBody.value.value ||
    !tradePoint.value.tradeId ||
    !supplierGroup1 ||
    !negotiationId.value
  )
    return
  await updateNegotiation({
    initial_assembly_date,
    final_assembly_date,
    initial_trading_date,
    trading_end_date,
    observation: editNegotiationsBody.value.observation,
    value: editNegotiationsBody.value.value,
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
    image: fileBody.value!,
    negotiationId: negotiationId.value
  })
}

const menu = ref()
const items = ref([
  {
    label: 'Excluir',
    icon: 'pi pi-trash',
    command: () => {
      handleDeleteNegotiation()
    }
  },
  {
    label: 'Ativar',
    icon: 'pi pi-check-circle',
    command: () => {
      if (!negotiationId.value) return

      updateStatusNegotiation({
        negotiationId: negotiationId.value,
        status: 0
      })
    },
    visible: computed(() => {
      return isCanceled.value
    })
  },
  {
    label: 'Cancelar',
    icon: 'pi pi-times-circle',
    command: () => {
      if (!negotiationId.value) return

      updateStatusNegotiation({
        negotiationId: negotiationId.value,
        status: 1
      })
    },
    visible: computed(() => {
      return !isCanceled.value
    })
  },
  {
    label: 'Compartilhar',
    icon: 'pi pi-refresh',
    visible: false
  },
  {
    label: 'Gerar Contrato',
    icon: 'pi pi-share-alt',
    command: () => {
      handleCreateNegotiationContract()
    },
    visible: computed(() => {
      return !contractId.value
    })
  },
  {
    label: 'Editar Contrato',
    icon: 'pi pi-file-edit',
    command: () => {
      router.push(`/trade/contrato/${contractId.value}`)
    },
    visible: computed(() => {
      return !!contractId.value
    })
  },
  {
    label: 'Visualizar Contrato',
    icon: 'pi pi-eye',
    command: () => {
      router.push(`/trade/contrato/${contractId.value}`)
    },
    visible: computed(() => {
      return !!contractId.value
    })
  }
])

async function handleCreateNegotiationContract() {
  const data = await createContract({
    buyer: me.value?.name,
    contract: '<p>Digite seu novo contrato</p>',
    name: 'Novo contrato de trade',
    is_pdf: false,
    type: 'text',
    negotiation_id: negotiationId.value,
    negotiation_type: 'trade'
  })

  if (data.id) {
    router.push(`/trade/contrato/${data.id}`)
  }
}

const toggle = (event: MouseEvent) => {
  menu.value.toggle(event)
}

async function handleDeleteNegotiation() {
  if (!negotiationId.value) return
  await deleteNegotiation(negotiationId.value)
  editNegotiation.value = false
  editNegotiationId.value = undefined
  tabValue.value = '1'
}

function back() {
  editNegotiation.value = false
  editNegotiationId.value = undefined
  tabValue.value = '1'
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
          :virtualScrollerOptions="{ itemSize: 40 }"
          :isLoading="isLoadingSupplierOptions"
          optionValue=""
          placeholder="Selecione o ID - fornecedor"
          required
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
      v-if="groupQuantity !== 3"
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
      <div class="flex text-neutral-500 text-xs gap-1 mt-2 pl-4">
        <i class="pi pi-exclamation-circle !text-xs" />
        <p>Obrigatório</p>
      </div>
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

      <div class="flex text-neutral-500 text-xs gap-1 mt-2 pl-4">
        <i class="pi pi-exclamation-circle !text-xs" />
        <p>Obrigatório</p>
      </div>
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
  </div>

  <div class="mt-8 flex flex-col items-center gap-6 lg:gap-8 lg:flex-row">
    <FormInputText
      v-model="editNegotiationsBody.observation"
      class="w-full"
      label="Observações"
      placeholder="Escreva aqui..."
    />

    <div class="relative w-full h-full card flex flex-col mt-3" v-if="!fileBody?.name">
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
        class="!font-medium !rounded-full !w-full !h-12 lg:!h-9 !text-neutral-500 border-[1px] !border-neutral-400 dark:!border-neutral-500 md:text-nowrap"
      />
    </div>
    <div class="flex w-full pr-8 h-10 items-center font-semibold relative" v-else>
      <p>{{ fileBody.name }}</p>

      <Button class="absolute right-0" unstyled icon="pi pi-times" @click="fileBody = undefined" />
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
        class="hidden !border-2 h-12 w-full min-w-[230px] max-w-[230px] lg:!flex"
        fluid
        rounded
        outlined
        label="Duplicar"
        @click="duplicateNegotiationModal = true"
      />
      <Button
        class="h-12 w-full max-w-[230px] min-w-[230px]"
        fluid
        label="Salvar"
        rounded
        @click="handleUpdateNegotiation"
      />
    </div>
  </div>
</template>
