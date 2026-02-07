<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { RetailMediaHooks } from '@/app/trade/negotiation-center/model/hooks/use-retail-media-hooks'
import FilterSelect from '@/core/components/filters/filter-select.vue'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'

const { createNegotiationModal } = storeToRefs(useRetailMediaStore())

const selectedCategory = ref<string | null>(null)
const selectedSupplier = ref<number | null>(null)
const selectedDates = ref<[Date, Date] | null>(null)

const { isTenant } = useVerifyUserGroup()

const { mutate: createRetailMedia } = RetailMediaHooks.tenant.useCreateRetailMedia()
const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
const { data: supplierOptions } = FilterHooks.tenant.useGetSuppliers(isTenant)

const router = useRouter()

const handleCreate = () => {
  if (!selectedCategory.value || !selectedSupplier.value || !selectedDates.value) {
    console.error('Preencha todos os campos!')
    return
  }

  createRetailMedia(
    {
      category: selectedCategory.value,
      supplierId: selectedSupplier.value,
      initialEffectiveDate: dateLocalFormat(selectedDates.value[0]),
      endEffectiveDate: dateLocalFormat(selectedDates.value[1])
    },
    {
      onSuccess: (data) => {
        createNegotiationModal.value = false
        router.push(`retail-media/${data?.id}`)
      }
    }
  )
}

const dateLocalFormat = (date: Date) => {
  const pad = (n: number) => n.toString().padStart(2, '0')

  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  const hours = pad(date.getHours())
  const minutes = pad(date.getMinutes())
  const seconds = pad(date.getSeconds())

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}
</script>

<template>
  <Button
    @click="createNegotiationModal = true"
    icon="pi pi-plus"
    rounded
    class="!fixed !bottom-10 !right-10"
  />

  <Dialog
    v-model:visible="createNegotiationModal"
    modal
    class="md:w-[800px] md:h-[480px] w-full h-full"
  >
    <template #header>
      <p class="font-bold text-xl md:text-2xl mx-auto">Cadastrar uma Negociação</p>
    </template>

    <div class="flex items-center gap-2">
      <i class="pi pi-exclamation-circle !text-xl text-danger-500" />
      <p>Crie negociações baseando-se nas oportunidades digitais</p>
    </div>

    <div class="grid md:grid-cols-2 gap-x-8 my-8">
      <FilterSelect
        v-model="selectedCategory"
        title="Categoria"
        placeholder="Selecione uma categoria"
        :options="categoriesOptions"
      />

      <div class="flex flex-col mb-8">
        <label for="store" class="font-medium mb-2">Fornecedor</label>
        <Select
          v-model="selectedSupplier"
          :options="supplierOptions"
          :filter="true"
          :virtualScrollerOptions="{ itemSize: 40 }"
          optionLabel="label"
          optionValue="value"
          placeholder="Selecione o fornecedor"
        />
      </div>

      <div class="flex flex-col mb-8 w-full store">
        <label for="" class="font-medium mb-2">Inicio e fim da Vigência</label>
        <DatePicker
          v-model="selectedDates"
          selectionMode="range"
          dateFormat="dd/mm/yy"
          showIcon
          showTime
          hourFormat="24"
          placeholder="Selecione uma data inicial e final"
        />
      </div>
    </div>

    <div class="fixed bottom-0 left-0 w-full flex flex-row justify-between gap-2 md:gap-20 p-5">
      <Button
        class="w-full"
        @click="createNegotiationModal = false"
        label="Cancelar"
        severity="contrast"
        rounded
      />
      <Button class="w-full" label="Cadastrar" @click="handleCreate" rounded />
    </div>
  </Dialog>
</template>
