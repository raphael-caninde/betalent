<script setup lang="tsx">
import { useConfirm } from 'primevue/useconfirm'
import { computed, onMounted, ref, toRaw, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import AppLoading from '@/core/components/app-loading.vue'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { AccessProfilesHooksFactory } from '@/infra/hooks/HTTP/planograms/access-profiles-hooks'
import type {
  AccessProfiles,
  AccessProfileSelectedOptions
} from '@/infra/models/planogram/access-profile'

import AccessProfileCreate from './access-profile-create.vue'

const { data: me } = useGetMe()
const router = useRouter()
const route = useRoute()
const queries = route.query as AccessProfileSelectedOptions
const companyId = Number(queries.companyId) || me.value?.tenantId!

const { pagination, search, rowIndex } = useTableSettings()

const params = computed(() => {
  return {
    companyId
  }
})

const { useGet, useActive, useInactive } = AccessProfilesHooksFactory()

const { data: accessProfiles, isFetching } = useGet(params)

const { mutate: inactiveAccessProfile } = useInactive()
const { mutate: activeAccessProfile } = useActive()

watch([accessProfiles], () => {
  updateAccessProfiles()
})

onMounted(() => {
  updateAccessProfiles()
})

const accessProfilesRaw = ref<AccessProfiles[] | undefined>()

const confirm = useConfirm()

function handleChangeUserStatus(index: number, groupId: number) {
  if (!accessProfilesRaw?.value) return
  const { isActive } = accessProfilesRaw.value[index]

  isActive ? handleInactiveUsers(groupId) : activeAccessProfile({ groupId, companyId })
}

function handleInactiveUsers(groupId: number) {
  confirm.require({
    message: 'Deseja realmente desativar este perfil de acesso?',
    header: 'Deseja desativar este perfil de acesso?',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-[107px] !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Desativar',
      class:
        '!rounded-full !py-3 !px-3 !w-[107px] !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },

    accept: () => {
      inactiveAccessProfile({ companyId, groupId })
    }
  })
}

function updateAccessProfiles() {
  accessProfilesRaw.value = toRaw(accessProfiles.value?.data)
}

const createAcessProfileModal = ref({
  isVisible: false,
  companyId: 0
})

function openCreateAccessProfileModal() {
  createAcessProfileModal.value.isVisible = true
  createAcessProfileModal.value.companyId = companyId
}

const defaultAccessProfiles = ['Admin', 'Gestor de Negócios', 'Operador de Loja']
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden">
    <DataTable
      :value="accessProfilesRaw"
      :loading="isFetching"
      sortMode="single"
      size="large"
      scrollHeight="600px"
      scrollable
      stripedRows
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
        body-class="!text-neutral-500 text-sm"
        field="name"
        header="Nome"
        class="sort-filter-company min-w-64"
        sortable
      />

      <Column
        body-class="!text-neutral-500 text-sm"
        header="Status"
        class="sort-filter-company w-full"
        sortable
      >
        <template #body="{ data, index }">
          <div class="flex items-center gap-4" v-if="!defaultAccessProfiles.includes(data.name)">
            <p v-if="data.isActive">Ativado</p>
            <p v-else>Desativado</p>
            <ToggleSwitch
              :model-value="data.isActive"
              @click="() => handleChangeUserStatus(index, data.id)"
            ></ToggleSwitch>
          </div>
        </template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm min-w-64"
        header="Permissões"
        :pt="{ columnHeaderContent: { class: 'justify-center' } }"
        class="sort-filter-company"
        sortable
      >
        <template #body="{ data }">
          <div class="flex justify-center w-full">
            <Button
              unstyled
              class="flex items-center justify-center !bg-transparent !rounded-xl !w-12 !h-12 border-2 text-neutral-600 border-neutral-200 dark:!text-neutral-400 dark:!border-neutral-900"
              @click="() => router.push(`permissoes/${companyId}/${data.id}/${data.name}`)"
            >
              <i class="pi pi-angle-right !text-xl" />
            </Button>
          </div>
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="accessProfiles?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>

  <ConfirmDialog>
    <template #message="slotProps">
      <div class="flex gap-4 fill-danger-500 max-w-[400px] items-center mb-10">
        <i class="!text-[24px] pi pi-info-circle text-red-500" />
        <p>{{ slotProps?.message?.message }}</p>
      </div>
    </template>
  </ConfirmDialog>

  <AccessProfileCreate v-model:create-acess-profile-modal="createAcessProfileModal" />

  <Button
    class="!fixed !right-10 bottom-10"
    rounded
    icon="pi pi-plus"
    @click="openCreateAccessProfileModal"
  />
</template>
