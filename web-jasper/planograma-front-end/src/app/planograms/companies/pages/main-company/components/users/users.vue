<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useConfirm } from 'primevue/useconfirm'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import AppLoading from '@/core/components/app-loading.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useCompaniesStore } from '@/core/stores/companies-store'
import { UsersHooksFactory } from '@/infra/hooks/HTTP/planograms/users-hooks'
import type { User } from '@/infra/models/planogram/users-models'

import DeleteUserConfirmation from './delete-user-confirmation.vue'
import RegisterUserModal from './register-user-modal.vue'
import ResetPassword from './reset-password.vue'

const { data: me } = useGetMe()

const { deleteUserModal, registerUserModal, userSelected, resetPasswordModal } = storeToRefs(
  useCompaniesStore.Users()
)

const { pagination, search, sort, resultsPerPageFormatted, debouncedSearch, rowIndex } =
  useTableSettings()

const confirm = useConfirm()

const params = computed(() => {
  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value,
    companyId: Number(companyId)
  }
})

const router = useRouter()
const { companyId } = router.currentRoute.value.params

const { useGet, useActive, useDeactive } = UsersHooksFactory()

const { data: users, isFetching } = useGet(params)

const { mutateAsync: active } = useActive()

const { mutateAsync: deactive } = useDeactive()

const handleToggle = (user: User) => {
  confirm.require({
    message: `Deseja realmente ${user.isActive ? 'desativar' : 'ativar'} o usuário ${user.name}?`,
    header: 'Confirmação',
    icon: 'pi pi-exclamation-circle',
    accept: () => {
      if (user.isActive) {
        deactive({
          companyId: Number(companyId),
          userId: user.id
        })
      } else {
        active({
          companyId: Number(companyId),
          userId: user.id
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
      label: user.isActive ? 'Desativar' : 'Ativar',
      class:
        '!rounded-full !py-3 !px-3 !w-28 !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium'
    }
  })
}

const menu = ref()
const items = ref([
  {
    label: 'Editar',
    icon: 'pi pi-refresh',
    command: () => {
      registerUserModal.value = true
    }
  },
  {
    label: 'Excluir',
    icon: 'pi pi-upload',
    command: () => {
      deleteUserModal.value = true
    }
  },
  {
    label: 'Redefinir senha',
    icon: 'pi pi-upload',
    command: () => {
      resetPasswordModal.value = true
    },
    visible: () => {
      let isVisible = false

      me.value?.featureFlag?.forEach((feature) => {
        if (feature.feature_key === 'reset_user_password') {
          isVisible = true
        }
      })

      return isVisible
    }
  }
])

const openMenu = (event: MouseEvent, user: User) => {
  if (menu.value) {
    menu.value.toggle(event)
    userSelected.value = user
  }
}

async function handleCreateUser() {
  userSelected.value = undefined
  registerUserModal.value = true
}
</script>

<template>
  <div class="flex flex-col mt-2 overflow-hidden rounded-xl max-2lg:hidden">
    <DataTable
      :value="users?.data"
      :loading="isFetching"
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
            {{ DateHelpers.formatDateCreatePlanogram(slotProps.data.createdAt) }}
          </p>
        </template>
      </Column>

      <Column
        field="name"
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
        field="email"
        header="E-mail"
        sortable
        class="sort-filter-email"
        :sort-field="() => customSort('email', 'sort-filter-email', sort)"
      />

      <Column
        header="Perfil de Acesso"
        sortable
        class="sort-filter-group_id"
        :sort-field="() => customSort('group_id', 'sort-filter-group_id', sort)"
      >
        <template #body="slotProps">
          <p class="text-sm font-normal !text-neutral-500">{{ slotProps.data.group.name }}</p>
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

      <Column>
        <template #body="slotProps">
          <Button
            type="button"
            icon="pi pi-ellipsis-v"
            @click="(event) => openMenu(event, slotProps.data)"
            aria-haspopup="true"
            aria-controls="overlay_menu"
            severity="contrast"
            class="!border-none"
          />
        </template>
      </Column>
    </DataTable>

    <Paginator
      :total-records="users?.meta?.total"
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
    <DataView :value="users?.data" data-key="id" class="rounded-t-xl">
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

      <template #list="user">
        <div class="flex flex-col">
          <div v-for="(item, index) in user.items" :key="index">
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
                <p class="font-medium content-center">Perfil de Acesso</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.group.name }}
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
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="users?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>

  <Menu ref="menu" id="overlay_menu" :model="items" :popup="true" />
  <RegisterUserModal />

  <DeleteUserConfirmation />
  <ResetPassword />

  <Button
    @click="handleCreateUser"
    unstyled
    class="fixed flex justify-center items-center bottom-8 right-8 border-[1px] border-neutral-50 dark:border-neutral-950 rounded-full h-12 w-12 text-neutral-50 bg-primary-500 hover:bg-primary-700"
  >
    <div class="pi pi-plus dark:text-neutral-950" />
  </Button>
</template>
