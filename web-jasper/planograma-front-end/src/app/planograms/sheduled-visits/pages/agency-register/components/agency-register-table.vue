<script setup lang="tsx">
import { useConfirm } from 'primevue/useconfirm'
import { computed } from 'vue'

import { useAgencyChangeStatus } from '@/app/planograms/sheduled-visits/model/hooks/use-agency-change-status'
import { useAgencyDelete } from '@/app/planograms/sheduled-visits/model/hooks/use-agency-delete'
import { useGetAgencyAdmin } from '@/app/planograms/sheduled-visits/model/hooks/use-get-agency-admin'
import AppLoading from '@/core/components/app-loading.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { formatCNPJ } from '@/core/infra/helpers/format-cnpj-helper'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useTableSettings from '@/core/model/hooks/use-table-settings'

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const confirm = useConfirm()

const paramsAdmin = computed(() => {
  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value
  }
})

const { data: agencyAdmin, isFetching: isFetchingAgencyAdmin } = useGetAgencyAdmin(paramsAdmin)
const { mutateAsync: mutateChangeStatus } = useAgencyChangeStatus()
const { mutateAsync: mutateDelete } = useAgencyDelete()

function handleChangeStatus(agencyId: number, isActive: boolean, agencyName: string) {
  if (isActive) {
    confirm.require({
      message: `Deseja realmente desativar a agência ${agencyName}?`,
      header: 'Deseja desativar esta agência?',
      icon: 'pi pi-exclamation-circle',
      rejectProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
        class: '!rounded-full !w-28 !py-3 !px-4 !h-10 !text-base !font-medium '
      },
      acceptProps: {
        label: 'Desativar',
        class:
          '!rounded-full !py-3 !px-3 !w-28 !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium'
      },
      accept: () => {
        mutateChangeStatus({ agencyId, isActive: !isActive, agencyName })
      }
    })
    return
  }
  mutateChangeStatus({ agencyId, isActive: !isActive, agencyName })
}
function handleDelete(agencyId: number, agencyName: string) {
  confirm.require({
    message: `Deseja realmente excluir a agência ${agencyName}?`,
    header: 'Deseja excluir esta agência?',
    icon: 'pi pi-exclamation-circle',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-28 !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Excluir',
      class:
        '!rounded-full !py-3 !px-3 !w-28 !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },
    accept: () => {
      mutateDelete({ agencyId, agencyName })
    }
  })
}
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden">
    <ConfirmDialog
      pt:content:class=""
      pt:icon:class="!text-danger-500 !text-2xl"
      pt:title:class="!text-base"
      pt:footer:class="flex flex-1 !items-end "
      class="!rounded-xl w-[30rem] h-60"
    />

    <DataTable
      :value="agencyAdmin?.data"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      stripedRows
      :loading="isFetchingAgencyAdmin"
    >
      <template #loading>
        <div class="">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div class="flex gap-5">
            <IconField class="flex items-center">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                :value="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600"
                id="searchInput"
              />
            </IconField>
          </div>

          <div class="flex items-center gap-5">
            <Select
              v-model="pagination.perPage"
              :options="resultsPerPageFormatted"
              optionLabel="label"
              option-value="value"
              class="w-fit h-[38px] dark:!border-neutral-600"
            />
          </div>
        </div>
      </template>

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8">
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhuma solicitação com este nome
        </div>
      </template>

      <Column
        body-class="text-sm "
        sortable
        header="Empresa"
        header-class="store-header"
        class="sort-name"
        :sort-field="() => customSort('name', 'sort-name', sort)"
        field="name"
      />

      <Column
        field="cnpj"
        body-class="!text-neutral-500 text-sm"
        sortable
        header="CNPJ"
        class="sort-cnpj"
        :sort-field="() => customSort('cnpj', 'sort-cnpj', sort)"
      >
        <template #body="slotProps">
          <div class="flex items-center gap-4">
            <div>{{ formatCNPJ(slotProps.data.cnpj) }}</div>
          </div>
        </template></Column
      >

      <Column
        field="email"
        body-class="!text-neutral-500 text-sm text-nowrap"
        sortable
        header="Email"
        class="sort-email"
        :sort-field="() => customSort('email', 'sort-email', sort)"
      />

      <Column
        field="isActive"
        body-class="!text-neutral-500 text-sm text-nowrap max-w-32"
        sortable
        header="Status"
        class="sort-is_active text-nowrap"
        :sort-field="() => customSort('is_active', 'sort-is_active', sort)"
      >
        <template #body="slotProps">
          <div class="flex w-auto max-w-32 justify-between">
            <div>
              {{ slotProps.data.isActive ? 'Ativado' : 'Desativado' }}
            </div>
            <ToggleSwitch
              :model-value="slotProps.data.isActive"
              @change="
                handleChangeStatus(slotProps.data.id, slotProps.data.isActive, slotProps.data.name)
              "
            />
          </div> </template
      ></Column>
      <Column field="delete" body-class="!text-neutral-500 text-sm " header="Excluir">
        <template #body="slotProps">
          <div class="pl-1">
            <Button
              @click="handleDelete(slotProps.data.id, slotProps.data.name)"
              unstyled
              class="border-[1px] rounded-xl border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-950"
            >
              <i class="pi pi-trash p-3" style="font-size: 1.375rem"></i>
            </Button></div></template
      ></Column>
    </DataTable>
    <Paginator
      :total-records="agencyAdmin?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
  <div
    class="flex flex-col mt-10 overflow-hidden rounded-xl 2lg:hidden bg-neutral-50 dark:bg-neutral-950"
  >
    <DataView unstyled :value="agencyAdmin?.data" data-key="id" class="rounded-t-xl">
      <template #header>
        <div class="flex flex-col items-center justify-between gap-5 p-5 mb-2 rounded-xl">
          <IconField class="flex items-center w-full">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              placeholder="Pesquisar"
              fluid
              class="w-full h-9 !rounded-lg dark:!border-neutral-600"
            />
          </IconField>

          <Select
            v-model="pagination.perPage"
            :options="resultsPerPageFormatted"
            optionLabel="label"
            option-value="value"
            class="w-full h-[38px] dark:!border-neutral-600"
          />
        </div>
      </template>

      <template #list="agency">
        <div class="flex flex-col">
          <div v-for="(item, index) in agency.items" :key="index">
            <div class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800">
              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Empresa</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.name }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">CNPJ</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ formatCNPJ(item.cnpj) }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Email</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.email }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Situação</p>
                <div
                  class="flex items-center justify-end gap-4 w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.isActive ? 'Ativado' : 'Desativado' }}
                  <ToggleSwitch
                    :model-value="item.isActive"
                    @change="handleChangeStatus(item.id, item.isActive, item.name)"
                  />
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Excluir</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <Button
                    unstyled
                    @click="handleDelete(item.id, item.name)"
                    class="border-[1px] rounded-xl border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-950"
                  >
                    <i class="pi pi-trash p-3" style="font-size: 1.375rem"></i>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="agencyAdmin?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
</template>
