<script setup lang="ts">
import { useConfirm } from 'primevue/useconfirm'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppLoading from '@/core/components/app-loading.vue'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { useActivateGroupTenant } from '../../../../model/hooks/use-activate-group-tenant'
import { useActivateGroupWebJasper } from '../../../../model/hooks/use-activate-group-webjasper'
import { useDeactivateGroupTenant } from '../../../../model/hooks/use-deactivate-group-tenant'
import { useDeactivateGroupWebJasper } from '../../../../model/hooks/use-deactivate-group-webjasper'
import { useGetGroupsTenant } from '../../../../model/hooks/use-get-groups-tenant'
import { useGetGroupsWebJasper } from '../../../../model/hooks/use-get-groups-webjasper'
import type { CompanyGroup } from '../../../../model/models/group'
import RegisterGroupModal from './register-group-modal.vue'

const { isTenant, isWebjasper } = useVerifyUserGroup()

const { search, sort, debouncedSearch } = useTableSettings()

const confirm = useConfirm()

const params = computed(() => {
  return {
    ...sort,
    search: debouncedSearch.value
  }
})

const router = useRouter()
const { companyId } = router.currentRoute.value.params

const { data: groupsTenant, isFetching: isFetchingTenant } = useGetGroupsTenant(isTenant, params)

const { data: groupsWebJasper, isFetching: isFetchingWebJasper } = useGetGroupsWebJasper(
  Number(companyId),
  isWebjasper,
  params
)

const groups = computed(() => {
  return groupsTenant.value || groupsWebJasper.value
})

const isFetching = computed(() => {
  return isFetchingTenant || isFetchingWebJasper
})

const isRegisterModalOpen = ref(false)

const { mutateAsync: activateGroupTenant } = useActivateGroupTenant()
const { mutateAsync: activateGroupWebJasper } = useActivateGroupWebJasper()

const { mutateAsync: deactivateGroupTenant } = useDeactivateGroupTenant()
const { mutateAsync: deactivateGroupWebJasper } = useDeactivateGroupWebJasper()

const handleToggle = (group: CompanyGroup) => {
  confirm.require({
    message: `Deseja realmente ${group.isActive ? 'desativar' : 'ativar'} o perfil de acesso ${group.name}?`,
    header: 'Confirmação',
    icon: 'pi pi-exclamation-circle',
    accept: () => {
      if (group.isActive) {
        isTenant.value
          ? deactivateGroupTenant({ groupId: Number(group.id), groupName: group.name })
          : deactivateGroupWebJasper({
              companyId: Number(companyId),
              groupId: Number(group.id),
              groupName: group.name
            })
      } else {
        isTenant.value
          ? activateGroupTenant({ groupId: Number(group.id), groupName: group.name })
          : activateGroupWebJasper({
              companyId: Number(companyId),
              groupId: Number(group.id),
              groupName: group.name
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
      label: group.isActive ? 'Desativar' : 'Ativar',
      class:
        '!rounded-full !py-3 !px-3 !w-28 !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium'
    }
  })
}

const openRegisterModal = () => {
  isRegisterModalOpen.value = true
}
</script>

<template>
  <div class="flex flex-col mt-2 overflow-hidden rounded-xl max-2lg:hidden">
    <DataTable
      :value="groups?.data"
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
        </div>
      </template>

      <Column
        header="Nome"
        sortable
        class="sort-filter-name"
        :sort-field="() => customSort('name', 'sort-filter-name', sort)"
      >
        <template #body="slotProps">
          <p class="text-sm font-normal !text-neutral-500">{{ slotProps.data.name }}</p>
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

      <!-- TODO: integrar com tela de permission -->
      <Column header="Permissões">
        <template #body="slotProps">
          <Button
            icon="pi pi-chevron-right"
            class="p-button-text p-button-rounded p-button-secondary"
            @click="
              () =>
                router.push(
                  `/planogramas/permissoes/${companyId}/${slotProps.data.id}/${slotProps.data.name}`
                )
            "
          />
        </template>
      </Column>
    </DataTable>

    <RegisterGroupModal v-model:isVisibleRegisterGroup="isRegisterModalOpen" />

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
    <DataView :value="groups?.data" data-key="id" class="rounded-t-xl">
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
        </div>
      </template>

      <template #list="group">
        <div class="flex flex-col">
          <div v-for="(item, index) in group.items" :key="index">
            <div class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800">
              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Nome</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.name }}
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

              <!-- TODO: integrar com tela de permission -->
              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Permissões</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <Button
                    icon="pi pi-chevron-right"
                    class="p-button-text p-button-rounded p-button-secondary"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Button
      @click="openRegisterModal"
      unstyled
      class="fixed flex justify-center items-center bottom-8 right-8 border-[1px] border-neutral-50 dark:border-neutral-950 rounded-full h-12 w-12 text-neutral-50 bg-primary-500 hover:bg-primary-700"
    >
      <div class="pi pi-plus dark:text-neutral-950" />
    </Button>
  </div>
</template>
