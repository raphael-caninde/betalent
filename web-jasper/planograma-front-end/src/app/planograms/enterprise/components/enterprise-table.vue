<script setup lang="tsx">
import { computed, ref, toRaw, watch } from 'vue'
import { useRouter } from 'vue-router'

import useTableSettings from '@/core/model/hooks/use-table-settings'

import type { CompanySupports } from '../../companies/model/models/company'
import { CompanyHooks } from '../infra/company-services'
import EnterpriseForm from './enterprise-form.vue'

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const params = computed(() => {
  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value
  }
})

const { data: companies } = CompanyHooks.webjasper.useGetCompanies(params)

const companiesRef = ref()

watch(
  companies,
  (newValue) => {
    companiesRef.value = toRaw(newValue?.data)
  },
  { immediate: true }
)

const router = useRouter()

const { mutate: updateCompanyStatus } = CompanyHooks.webjasper.useUpdateStatus()

const seeMoreModalVisible = ref(false)
const supportsData = ref([] as CompanySupports[])
</script>

<template>
  <div class="flex flex-col mt-18 overflow-hidden rounded-xl max-lg:hidden">
    <DataTable
      :value="companiesRef"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      stripedRows
      :rows="pagination.perPage"
      class="bg-neutral-50 dark:bg-neutral-950 h-[685px]"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div class="flex gap-5">
            <IconField class="flex items-center">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600"
              />
            </IconField>
          </div>
          <div class="flex gap-5 items-center">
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

      <Column field="name" sortable header="Empresa" body-class="text-sm !text-neutral-500" />

      <Column field="cnpj" sortable header="CNPJ" body-class="text-sm !text-neutral-500" />

      <Column
        field="address.city"
        sortable
        header="Cidade"
        body-class="text-sm !text-neutral-500"
      />

      <Column
        field="address.state"
        sortable
        header="Estado"
        body-class="text-sm !text-neutral-500"
      />

      <Column field="storeCount" sortable header="Lojas" body-class="text-sm !text-neutral-500" />

      <Column field="userCount" sortable header="Usuários" body-class="text-sm !text-neutral-500" />

      <Column header="Analistas de categoria" body-class="text-sm !text-neutral-500">
        <template #body="{ data }">
          <div class="flex">
            <span class="truncate max-w-[180px] block">
              {{ data.supports.map((n: CompanySupports) => n.name).join(', ') }}
            </span>
            <template v-if="data.supports.length > 1">
              <Button
                label="Ver mais"
                unstyled
                class="text-primary underline text-nowrap"
                :onclick="
                  () => {
                    supportsData = data.supports
                    seeMoreModalVisible = true
                  }
                "
              />
            </template>
          </div>
        </template>
      </Column>

      <Column header="Situação">
        <template #body="{ data }">
          <div class="flex items-center gap-4 !text-neutral-500">
            <p class="text-nowrap min-w-20 text-sm !text-neutral-500">
              {{ data.isActive ? 'Ativado' : 'Desativado' }}
            </p>
            <ToggleSwitch
              v-model="data.isActive"
              @change="updateCompanyStatus({ companyId: data.id, status: data.isActive })"
            />
          </div>
        </template>
      </Column>

      <Column header="Visualizar" class="text-center">
        <template #body="{ data }">
          <Button
            @click="() => router.push(`/planogramas/empresa/${data.id}`)"
            icon="pi pi-chevron-right"
            class="w-12 h-12 flex items-center justify-center rounded-3xl !border-neutral-100 !bg-neutral-100 !text-gray-600 !dark:bg-black dark:!text-neutral-300 !dark:!border-neutral-700 shadow-md"
          />
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="companies?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
    <EnterpriseForm />
  </div>

  <div class="lg:hidden flex-col mt-10 overflow-hidden rounded-xl">
    <DataView :value="companies?.data" data-key="id" paginator :rows="pagination.perPage">
      <template #header>
        <div class="flex flex-col items-center justify-between gap-4 pt-2 pb-2">
          <IconField class="w-full flex items-center">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              placeholder="Pesquisar"
              class="w-full h-9 rounded-lg dark:border-neutral-600"
            />
          </IconField>

          <Select
            v-model="pagination.perPage"
            :options="resultsPerPageFormatted"
            optionLabel="label"
            option-value="value"
            class="w-fit h-[38px] dark:!border-neutral-600"
          />
        </div>
      </template>

      <template #list="{ items }">
        <div class="flex flex-col gap-4">
          <div
            v-for="(item, index) in items"
            :key="index"
            class="p-4 border-b border-dashed border-neutral-300 dark:border-neutral-700"
          >
            <div class="grid grid-cols-2 gap-2 p-2">
              <p
                class="text-sm p-2 font-medium border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                Empresa
              </p>
              <p
                class="text-sm p-2 text-neutral-500 text-right border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                {{ item.enterprise }}
              </p>

              <p
                class="text-sm p-2 font-medium border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                CNPJ
              </p>
              <p
                class="text-sm p-2 text-neutral-500 text-right border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                {{ item.cnpj }}
              </p>

              <p
                class="text-sm p-2 font-medium border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                Cidade
              </p>
              <p
                class="text-sm p-2 text-neutral-500 text-right border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                {{ item.city }}
              </p>

              <p
                class="text-sm p-2 font-medium border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                Estado
              </p>
              <p
                class="text-sm p-2 text-neutral-500 text-right border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                {{ item.state }}
              </p>

              <p
                class="text-sm p-2 font-medium border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                Lojas
              </p>
              <p
                class="text-sm p-2 text-neutral-500 text-right border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                {{ item.store }}
              </p>

              <p
                class="text-sm p-2 font-medium border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                Usuários
              </p>
              <p
                class="text-sm p-2 text-neutral-500 text-right border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                {{ item.users }}
              </p>
            </div>

            <div
              class="flex justify-between items-center mt-2 border-b border-dashed border-neutral-300 dark:border-neutral-700 pb-2 p-3"
            >
              <p class="text-sm font-medium">Situação</p>
              <div class="flex items-center gap-4">
                <p class="text-sm text-neutral-500">
                  {{ item.isActive ? 'Ativado' : 'Desativado' }}
                </p>
                <ToggleSwitch v-model="item.isActive" />
              </div>
            </div>

            <div class="flex justify-between items-center mt-2 pb-2 p-3">
              <p class="text-sm font-medium">Visualizar</p>
              <Button
                icon="pi pi-chevron-right"
                class="w-10 h-10 flex items-center justify-center rounded-full border border-neutral-300 bg-neutral-100 text-gray-600 dark:bg-black dark:text-neutral-300 dark:border-neutral-700 shadow-md"
              />
            </div>
          </div>
        </div>
      </template>
    </DataView>
  </div>

  <Dialog v-model:visible="seeMoreModalVisible" modal header="Analistas de categoria" class="w-1/3">
    <div>
      <ul class="list-disc list-inside flex flex-wrap gap-8 justify-center">
        <li v-for="(item, index) in supportsData" :key="index">
          {{ item.name }}
        </li>
      </ul>
    </div>
  </Dialog>

  <EnterpriseForm />
</template>

<style lang="css">
.p-select {
  border-radius: 8px !important;
}

.p-paginator {
  background-color: var(--p-paginator-background-custom) !important;
}

.p-paginator-page.p-paginator-page-selected {
  background-color: theme('colors.orange.500') !important;
  color: #ffffff !important;
}
</style>
