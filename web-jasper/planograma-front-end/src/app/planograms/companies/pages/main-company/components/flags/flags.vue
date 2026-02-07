<script setup lang="ts">
import { useConfirm } from 'primevue/useconfirm'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import { FlagsHooks } from '@/app/planograms/companies/model/hooks/flags-hooks'
import AppLoading from '@/core/components/app-loading.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { CompanyFlag } from '../../../../model/models/flag'
import RegisterFlagModal from './register-flag-modal.vue'

const { isTenant, isWebjasper } = useVerifyUserGroup()

const { pagination, search, sort, resultsPerPageFormatted, debouncedSearch, rowIndex } =
  useTableSettings()

const confirm = useConfirm()

const params = computed(() => {
  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value
  }
})

const router = useRouter()
const { companyId } = router.currentRoute.value.params

const { data: flagsTenant, isFetching: isFetchingTenant } = FlagsHooks.tenant.useGetFlags(
  isTenant,
  params
)

const { data: flagsWebJasper, isFetching: isFetchingWebJasper } = FlagsHooks.webjasper.useGetFlags(
  Number(companyId),
  isWebjasper,
  params
)

const flags = computed(() => {
  return flagsTenant.value || flagsWebJasper.value
})

const isFetching = computed(() => {
  return isFetchingTenant || isFetchingWebJasper
})

const isRegisterModalOpen = ref(false)

const openRegisterModal = () => {
  isRegisterModalOpen.value = true
}

const isFormModalOpen = ref(false)
const flagToEdit = ref<CompanyFlag | null>(null)

const { mutate: deleteFlagTenant } = FlagsHooks.tenant.useDelete()
const { mutate: deleteFlagWebJasper } = FlagsHooks.webjasper.useDelete()

const { mutateAsync: activateFlagTenant } = FlagsHooks.tenant.useActive()
const { mutateAsync: activateFlagWebJasper } = FlagsHooks.webjasper.useActive()

const { mutateAsync: deactivateFlagTenant } = FlagsHooks.tenant.useDeactive()
const { mutateAsync: deactivateFlagWebJasper } = FlagsHooks.webjasper.useDeactive()

const handleToggle = (flag: CompanyFlag) => {
  confirm.require({
    message: `Deseja realmente ${flag.isActive ? 'desativar' : 'ativar'} a bandeira ${flag.name}?`,
    header: 'Confirmação',
    icon: 'pi pi-exclamation-circle',
    accept: () => {
      if (flag.isActive) {
        isTenant.value
          ? deactivateFlagTenant({ flagId: flag.id, flagName: flag.name })
          : deactivateFlagWebJasper({
              companyId: Number(companyId),
              flagId: flag.id,
              flagName: flag.name
            })
      } else {
        isTenant.value
          ? activateFlagTenant({ flagId: flag.id, flagName: flag.name })
          : activateFlagWebJasper({
              companyId: Number(companyId),
              flagId: flag.id,
              flagName: flag.name
            })
      }
      confirm.close()
    },
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-28 !py-3 !px-4 !h-10 !text-base !font-medium'
    },
    acceptProps: {
      label: flag.isActive ? 'Desativar' : 'Ativar',
      class:
        '!rounded-full !py-3 !px-3 !w-28 !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium'
    }
  })
}

const handleDelete = (flag: CompanyFlag) => {
  confirm.require({
    message: `Deseja realmente excluir a bandeira ${flag.name}?`,
    header: 'Confirmação',
    icon: 'pi pi-exclamation-circle',
    accept: () => {
      if (isTenant.value) {
        deleteFlagTenant({ flagId: flag.id, flagName: flag.name })
      } else {
        deleteFlagWebJasper({ companyId: Number(companyId), flagId: flag.id, flagName: flag.name })
      }
      confirm.close()
    },
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-28 !py-3 !px-4 !h-10 !text-base !font-medium'
    },
    acceptProps: {
      label: 'Excluir',
      class:
        '!rounded-full !py-3 !px-3 !w-28 !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium'
    }
  })
}

const openFormModal = (flag: CompanyFlag | null = null) => {
  flagToEdit.value = flag
  isFormModalOpen.value = true
}
</script>

<template>
  <div class="flex flex-col mt-1 overflow-hidden rounded-xl max-2lg:hidden">
    <DataTable
      :value="flags?.data"
      :loading="isFetching.value"
      sortMode="single"
      size="large"
      scrollHeight="600px"
      scrollable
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
                class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px]"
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

      <Column
        header="Data de Criação"
        sortable
        class="sort-filter-created_at"
        :sort-field="() => customSort('created_at', 'sort-filter-created_at', sort)"
      >
        <template #body="slotProps">
          <p class="text-sm font-normal !text-neutral-500">
            {{ DateHelpers.formatDate(slotProps.data.createdAt) }}
          </p>
        </template>
      </Column>

      <Column
        field="name"
        header="Bandeira"
        sortable
        class="sort-filter-name"
        :sort-field="() => customSort('name', 'sort-filter-name', sort)"
      >
        <template #body="slotProps">
          <p class="text-sm font-normal !text-neutral-500">{{ slotProps.data.name }}</p>
        </template>
      </Column>

      <Column
        field="image"
        header="Imagem"
        sortable
        class="sort-filter-image_url"
        :sort-field="() => customSort('image_url', 'sort-filter-image_url', sort)"
      >
        <template #body="slotProps">
          <img :src="slotProps.data.image" class="w-[69px] h-[37px] rounded-[4px]" alt="Bandeira" />
        </template>
      </Column>

      <Column
        field="isActive"
        header="Status"
        sortable
        class="sort-filter-is_active"
        :sort-field="() => customSort('is_active', 'sort-filter-is_active', sort)"
      >
        <template #body="slotProps">
          <div class="flex items-center gap-2">
            <p class="text-sm font-normal !text-neutral-500">
              {{ slotProps.data.isActive ? 'Ativado' : 'Desativado' }}
            </p>
            <ToggleSwitch
              :modelValue="slotProps.data.isActive"
              @update:modelValue="() => handleToggle(slotProps.data)"
            />
          </div>
        </template>
      </Column>

      <Column header="Editar">
        <template #body="slotProps">
          <Button
            icon="pi pi-pencil"
            class="p-button-text p-button-rounded p-button-secondary"
            @click="openFormModal(slotProps.data)"
          />
        </template>
      </Column>

      <Column header="Excluir">
        <template #body="slotProps">
          <Button
            icon="pi pi-trash"
            class="p-button-text p-button-rounded p-button-danger"
            @click="handleDelete(slotProps.data)"
          />
        </template>
      </Column>
    </DataTable>

    <RegisterFlagModal
      v-model:companyId="companyId"
      v-model:flag="flagToEdit"
      v-model:isVisibleRegisterFlag="isFormModalOpen"
    />

    <RegisterFlagModal
      v-model:companyId="companyId"
      v-model:isVisibleRegisterFlag="isRegisterModalOpen"
    />

    <Paginator
      :total-records="flags?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />

    <ConfirmDialog />

    <Button
      @click="openRegisterModal"
      unstyled
      class="fixed flex justify-center items-center bottom-8 right-8 border-[1px] border-neutral-50 dark:border-neutral-950 rounded-full h-12 w-12 text-neutral-50 bg-primary-500 hover:bg-primary-700"
    >
      <div class="pi pi-plus dark:text-neutral-950" />
    </Button>
  </div>
  <div
    class="flex flex-col mt-10 overflow-hidden rounded-xl 2lg:hidden bg-neutral-50 dark:bg-neutral-950"
  >
    <DataView :value="flags?.data" data-key="id" class="rounded-t-xl">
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

      <template #list="flag">
        <div class="flex flex-col">
          <div v-for="(item, index) in flag.items" :key="index">
            <div class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800">
              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Data de Criação</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ DateHelpers.formatDate(item.createdAt) }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Bandeira</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.name }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Imagem</p>
                <div
                  class="flex justify-end w-44 rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <img :src="item.image" class="w-[69px] h-[37px] rounded-[4px]" alt="Bandeira" />
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Status</p>
                <div
                  class="flex items-center justify-end gap-4 w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.isActive ? 'Ativado' : 'Desativado' }}
                  <ToggleSwitch
                    :modelValue="item.isActive"
                    @update:modelValue="() => handleToggle(item)"
                  />
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Editar</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <Button
                    icon="pi pi-pencil"
                    class="p-button-text p-button-rounded p-button-secondary"
                    @click="openFormModal(item)"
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
                    icon="pi pi-trash"
                    class="p-button-text p-button-rounded p-button-danger"
                    @click="handleDelete(item)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="flags?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
    <Button
      @click="openRegisterModal"
      unstyled
      class="fixed flex justify-center items-center bottom-8 right-8 border-[1px] border-neutral-50 dark:border-neutral-950 rounded-full h-12 w-12 text-neutral-50 bg-primary-500 hover:bg-primary-700"
    >
      <div class="pi pi-plus dark:text-neutral-950" />
    </Button>
  </div>
</template>
