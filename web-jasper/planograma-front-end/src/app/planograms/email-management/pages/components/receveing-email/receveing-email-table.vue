<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { useConfirm } from 'primevue/useconfirm'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import AppTrade from '@/assets/images/app-trade.png'
import AppLoading from '@/core/components/app-loading.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useStockoutEmailStore } from '@/core/stores/stockout-email.store'

import IconFormat from '../../../../../../core/components/icon-format.vue'
import { ReceveingEmailHooksFactory } from '../../../infra/hooks/receveing-email-hooks'
import type { ReceveingEmailtList } from '../../../infra/models/receveing-email-models'
import type { EmailManagementFilters } from '../email-management-filter.vue'
import CreateOrEditEmailModal from './create-or-edit-email-modal.vue'

const { createReceveingtEmailModal, selectReceveingEmail } = storeToRefs(useStockoutEmailStore())

const { useActive, useDelete, useDisable, useGet } = ReceveingEmailHooksFactory()

const { mutateAsync: deleteStockoutEmail } = useDelete()
const { mutateAsync: disableStockoutEmail } = useDisable()
const { mutateAsync: activeStockoutEmail } = useActive()

const confirm = useConfirm()
const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as EmailManagementFilters

  return {
    ...pagination,
    ...sort,
    companyId: queriesFormatted?.companyId,
    storeId: queriesFormatted?.storeId,
    search: debouncedSearch.value
  }
})

const { data: stockoutEmailList, isFetching } = useGet(params)

const companyId = computed(() => {
  return Number(route.query.companyId)
})

function toggleStatusDisable(stockoutEmailId: number, email: string) {
  confirm.require({
    message: 'Deseja realmente desativar este usuário?',
    header: 'Deseja desativar esse usuário?',
    icon: 'pi pi-exclamation-circle',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-[140px] !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Desativar',
      class:
        '!rounded-full !py-3 !px-3 !w-[140px] !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },
    accept: () => {
      disableStockoutEmail({
        stockoutEmailId,
        companyId: companyId.value,
        email
      })
    }
  })
}

function toggleStatusActive(stockoutEmailId: number, email: string) {
  activeStockoutEmail({
    stockoutEmailId,
    companyId: companyId.value,
    email
  })
}

function handleDeleteConfirm(stockoutEmailId: number, email: string) {
  confirm.require({
    message: 'Confirmação de exclusão',
    header: 'Você tem certeza que deseja excluir este email?',
    icon: 'pi pi-exclamation-circle',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-[140px] !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Excluir',
      class:
        '!rounded-full !py-3 !px-3 !w-[107px] !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },
    accept: () => {
      deleteStockoutEmail({
        companyId: companyId.value,
        stockoutEmailId,
        email
      })
    }
  })
}

const { exportFile, items, toggle } = useExportTableFile()

const menuTable = ref()
const itemsTable = ref([
  {
    label: 'Editar',
    icon: 'pi pi-pencil',
    command: () => {
      if (selectReceveingEmail.value) {
        createReceveingtEmailModal.value = true
      }
    }
  },
  {
    label: 'Excluir',
    icon: 'pi pi-trash',
    command: () => {
      if (selectReceveingEmail.value)
        handleDeleteConfirm(Number(selectReceveingEmail.value.id), selectReceveingEmail.value.email)
    }
  }
])

const toggleTable = (event: MouseEvent, email: ReceveingEmailtList) => {
  menuTable.value.toggle(event)
  selectReceveingEmail.value = email
}
</script>

<template>
  <div>
    <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden">
      <DataTable
        :value="stockoutEmailList?.data"
        sortMode="single"
        size="large"
        scroll-height="600px"
        stripedRows
        scrollable
        :loading="isFetching"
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

              <Button
                unstyled
                class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
                @click="toggle"
              >
                <template #default>
                  <div class="flex items-center gap-6">
                    <p>Exportar</p>
                    <ChevronDownIcon class="w-6 dark:fill-neutral-50" />
                  </div>
                </template>
              </Button>

              <Popover ref="exportFile">
                <div class="flex flex-col gap-4 p-4">
                  <Button
                    unstyled
                    v-for="item in items"
                    :key="item.label"
                    class="flex items-center gap-5 py-1 dark:text-neutral-50 text-neutral-950"
                    @click="(event) => item.command(event)"
                  >
                    <IconFormat :item="item" />
                  </Button>
                </div>
              </Popover>
            </div>
          </div>
        </template>

        <template #empty>
          <div class="flex items-center justify-center gap-2 py-8">
            <SearchPlus class="fill-yellow-50" />
            Não foi encontrado nenhuma solicitação com este nome
          </div>
        </template>

        <Column
          field="createdAt"
          body-class="text-sm"
          sortable
          header="Data da Criação"
          class="sort-filter-created whitespace-nowrap"
          :sort-field="() => customSort('createdAt', 'sort-filter-created', sort)"
        >
          <template #body="slotProps">
            <p class="text-sm text-nowrap">
              {{ new Date(slotProps.data.createdAt).toLocaleDateString('pt-BR') }}
            </p>
          </template>
        </Column>

        <Column
          field="store.name"
          body-class="!text-neutral-500 text-sm"
          sortable
          header="Loja"
          class="sort-filter-store"
          :sort-field="() => customSort('store_id', 'sort-filter-store', sort)"
        />

        <Column
          field="name"
          body-class="!text-neutral-500 text-sm whitespace-nowrap"
          sortable
          header="Nome"
          class="sort-filter-nome"
          :sort-field="() => customSort('name', 'sort-filter-nome', sort)"
        />

        <Column
          field="email"
          body-class="!text-neutral-500 text-sm"
          sortable
          header="E-mail"
          class="sort-filter-email"
          :sort-field="() => customSort('email', 'sort-filter-email', sort)"
        >
          <template #body="slotProps">
            <div class="flex w-auto justify-between">
              <div>{{ slotProps.data.email }}</div>
            </div>
          </template>
        </Column>

        <Column
          field="category"
          body-class="!text-neutral-500 text-sm"
          sortable
          header="Categoria"
          class="sort-filter-category"
          :sort-field="() => customSort('category', 'sort-filter-category', sort)"
        >
          <template #body="slotProps">
            <div class="flex w-auto justify-between">
              <div>{{ slotProps.data.category }}</div>
            </div>
          </template>
        </Column>

        <Column
          field="isActive"
          body-class="!text-neutral-500 text-sm"
          sortable
          header="Status"
          class="sort-filter-status"
          :sort-field="() => customSort('is_active', 'sort-filter-status', sort)"
        >
          <template #body="slotProps">
            <div class="flex gap-2 w-auto justify-between">
              <div>
                {{ slotProps.data.isActive ? 'Ativado' : 'Desativado' }}
              </div>
              <ToggleSwitch
                :model-value="slotProps.data.isActive"
                @change="
                  slotProps.data.isActive
                    ? toggleStatusDisable(slotProps.data.id, slotProps.data.email)
                    : toggleStatusActive(slotProps.data.id, slotProps.data.email)
                "
              />
            </div>
          </template>
        </Column>

        <Column field="actions" body-class="!text-neutral-500 text-sm">
          <template #body="slotProps">
            <div class="flex items-center justify-end">
              <Button
                type="button"
                icon="pi pi-ellipsis-v"
                @click="(e) => toggleTable(e, slotProps.data)"
                aria-haspopup="true"
                class="!border-none !bg-transparent"
                severity="secondary"
                aria-controls="overlay_menu"
              />
              <Menu ref="menuTable" id="overlay_menu" :model="itemsTable" :popup="true" />
            </div>
          </template>
        </Column>
      </DataTable>

      <Paginator
        :total-records="stockoutEmailList?.meta.total"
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
      <DataView unstyled :value="stockoutEmailList?.data" data-key="id" class="rounded-t-xl">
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

            <Button
              unstyled
              class="w-full !rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
              @click="toggle"
            >
              <template #default>
                <div class="flex items-center justify-between">
                  <p>Exportar</p>
                  <ChevronDownIcon class="w-6 dark:fill-neutral-50" />
                </div>
              </template>
            </Button>

            <Popover ref="exportFile">
              <div class="flex flex-col gap-4 p-4">
                <Button
                  unstyled
                  v-for="item in items"
                  :key="item.label"
                  class="flex items-center gap-5 py-1 dark:text-neutral-50 text-neutral-950"
                  fluid
                  @click="(event) => item.command(event)"
                >
                  <IconFormat :item="item" />
                </Button>
              </div>
            </Popover>
          </div>
        </template>

        <template #list="{ items }">
          <div class="flex flex-col">
            <div v-for="(item, index) in items" :key="index">
              <div class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800">
                <div class="flex items-center gap-4 mb-4">
                  <img :src="AppTrade" class="w-[40px] h-[40px]" alt="store" />
                  <p class="text-sm font-bold">{{ item.store.name }}</p>
                </div>

                <div
                  class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
                >
                  <p class="font-medium content-center">E-mail</p>
                  <div
                    class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                  >
                    {{ item.email }}
                  </div>
                </div>

                <div
                  class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
                >
                  <p class="font-medium content-center">Status</p>
                  <div
                    class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                  >
                    <div class="flex justify-end gap-2 items-center">
                      <div>{{ item.isActive ? 'Ativado' : 'Desativado' }}</div>
                      <ToggleSwitch
                        v-model="item.isActive"
                        @change="
                          item.isActive
                            ? toggleStatusDisable(Number(item.id), item.email)
                            : toggleStatusActive(Number(item.id), item.email)
                        "
                      />
                    </div>
                  </div>
                </div>

                <div
                  class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
                >
                  <p class="font-medium content-center">Excluir</p>
                  <Button
                    @click="handleDeleteConfirm(Number(item.id), item.email)"
                    unstyled
                    class="border-[1px] rounded-xl border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-950"
                  >
                    <i class="pi pi-trash p-3" style="font-size: 1.375rem"></i>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </template>
      </DataView>

      <Paginator
        :total-records="stockoutEmailList?.meta.total"
        :rows="pagination.perPage"
        v-on:page="
          (pageState) => {
            pagination.page = pageState.page + 1
          }
        "
        v-model:first="rowIndex"
      />
    </div>
  </div>

  <CreateOrEditEmailModal />
</template>
