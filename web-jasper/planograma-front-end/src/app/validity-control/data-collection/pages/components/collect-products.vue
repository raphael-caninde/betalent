<script setup lang="tsx">
import useVuelidate from '@vuelidate/core'
import { computed, ref, watch } from 'vue'

import FilterSelect from '@/core/components/filters/filter-select.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { useGetStoresFilterTenant } from '@/core/model/hooks/filters-tenant/use-get-stores-filter-tenant'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { Validators } from '@/core/model/validators'

import { useGetProdut } from '../../model/hooks/use-get-product'
import { useSaveCollectProduct } from '../../model/hooks/use-save-collect-product'

const { isTenant } = useVerifyUserGroup()

const { mutate: saveproductCollect } = useSaveCollectProduct()

const { data: storesOptionsTenant } = useGetStoresFilterTenant(isTenant)

const formState = ref({
  storeId: 0,
  productId: 0,
  ean: '',
  product: '',
  category: '',
  quantity: 0,
  validity: null
})

const initialState = ref({ ...formState.value })

const eanRef = computed(() => {
  return formState.value.ean
})

const { refetch } = useGetProdut(eanRef)

const rules = computed(() => ({
  productId: {
    required: Validators.required('O campo loja é obrigatório')
  },
  storeId: {
    required: Validators.required('O campo loja é obrigatório')
  },
  quantity: {
    required: Validators.required('O campo quantidade é obrigatório'),
    minValue: Validators.minValue(1, 'A quantidade deve ser maior que 0')
  },
  validity: {
    required: Validators.required('O campo validade é obrigatório')
  }
}))

const validateForm = useVuelidate(rules, formState)

watch(
  () => formState.value.ean,
  async (newEan) => {
    if (!newEan) return

    const result = await refetch()

    formState.value = {
      ...formState.value,
      product: result.data?.data?.[0]?.description || '',
      category: result.data?.data?.[0]?.category || '',
      productId: result.data?.data?.[0]?.id || 0
    }
  }
)

const handleSaveCollectProduct = async (e: Event) => {
  e.preventDefault()
  const formatDate = DateHelpers.localeToIsoDateString(formState.value.validity)

  const isValid = await validateForm.value.$validate()
  if (!isValid || !formatDate) return

  saveproductCollect(
    {
      storeId: formState.value.storeId,
      productId: formState.value.productId,
      quantity: formState.value.quantity,
      validity: formatDate,
      product: formState.value.product
    },
    {
      onSuccess: () => {
        formState.value = { ...initialState.value }
      }
    }
  )
}
</script>

<template>
  <form
    @submit="handleSaveCollectProduct"
    class="flex flex-wrap items-center max-md:mb-0 bg-neutral-50 dark:bg-neutral-950 rounded-xl w-full p-4 mt-9"
  >
    <div class="w-full grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-8">
      <div class="flex flex-col w-full gap-2">
        <label for="ean" class="dark:text-neutral-50 text-neutral-950">EAN</label>
        <InputText
          fluid
          id="ean"
          placeholder="Digite o EAN"
          type="text"
          v-model="formState.ean"
          class="rounded-lg h-11"
        />
      </div>

      <FilterSelect
        title="Produto"
        placeholder="Selecione"
        disabled
        optionLabel="value"
        v-model="formState.product"
        :options="[{ label: formState.product, value: formState.product }]"
      />

      <FilterSelect
        title="Categoria"
        placeholder="Selecione"
        disabled
        v-model="formState.category"
        :options="[{ label: formState.category, value: formState.category }]"
      />

      <FilterSelect
        title="Loja"
        v-model="formState.storeId"
        placeholder="Selecione uma loja"
        :options="storesOptionsTenant"
        required
      />

      <div class="flex flex-col w-full gap-2">
        <label class="dark:text-neutral-50 text-neutral-950">Quantidade</label>
        <InputNumber
          showButtons
          v-model="formState.quantity"
          buttonLayout="horizontal"
          :min="0"
          :max="99999999"
          class="w-full h-11"
          input-class="w-full rounded-xl text-center"
          increment-button-icon="pi pi-plus"
          decrement-button-icon="pi pi-minus"
        />
      </div>

      <div class="flex flex-col w-full gap-3 rounded-tr-full">
        <label class="font-medium" for="date">Validade</label>
        <DatePicker
          dateFormat="dd/mm/yy"
          showIcon
          iconDisplay="input"
          placeholder="Selecione uma data"
          input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600 h-11"
          showButtonBar
          v-model="formState.validity"
        />
      </div>
    </div>
    <div class="flex justify-end w-full mt-3">
      <Button
        unstyled
        class="flex justify-center items-center h-12 scale-[0.99] rounded-[32px] pt-4 pr-3 pb-4 pl-3 bg-primary-500 text-neutral-50 dark:text-black hover:bg-primary-700 max-w-[348px] w-full transition-colors"
        type="submit"
      >
        Salvar na Lista
      </Button>
    </div>
  </form>
</template>
