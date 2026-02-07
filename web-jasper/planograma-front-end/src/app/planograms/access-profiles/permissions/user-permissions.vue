<script setup lang="ts">
import { useConfirm } from 'primevue/useconfirm'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import BottomBar from '@/core/components/bottom-bar.vue'
import TopSection from '@/core/components/top-section.vue'
import { AccessProfilesHooksFactory } from '@/infra/hooks/HTTP/planograms/access-profiles-hooks'
import { PermissionsHooksFactory } from '@/infra/hooks/HTTP/planograms/permissions-hooks'
import type { AccessProfilesGetOne } from '@/infra/models/planogram/access-profile'

const router = useRouter()
const companyId = router.currentRoute.value.params.companyId as string
const groupId = router.currentRoute.value.params.groupId as string
const groupName = router.currentRoute.value.params.groupName as string

const { useGetAllPermissions, useGetAllGroupPermissions, useUpdateGroupPermissions } =
  PermissionsHooksFactory()

const { useDelete, useActive, useInactive, useGetOneAccessProfile } = AccessProfilesHooksFactory()

const params = computed(() => {
  return { companyId: Number(companyId), groupId: Number(groupId) }
})

const permissionsRaw = ref<Set<string>>(new Set())

const { data: allPermissions } = useGetAllPermissions()
const { data: groupPermissions } = useGetAllGroupPermissions(params)

const { mutateAsync: updateGroupPermission } = useUpdateGroupPermissions()
const { mutateAsync: deleteAccessProfile } = useDelete()

const { mutate: inactiveAccessProfile } = useInactive()
const { mutate: activeAccessProfile } = useActive()
const { data: accessProfilesData } = useGetOneAccessProfile(params)

const accessProfiles = computed<AccessProfilesGetOne>(() => {
  return {
    id: accessProfilesData?.value?.data?.data?.id || 0,
    name: accessProfilesData?.value?.data?.data?.name || '',
    isActive: accessProfilesData?.value?.data?.data?.is_active || false,
    usersCount: accessProfilesData?.value?.data?.data?.users_count || 0
  }
})

const confirm = useConfirm()

const selectAll = ref()
const search = ref()
const isEditing = ref(false)

let beforeEditing = ref<Set<string>>(new Set())
let beforeEditingSelectAll = ref()

const startEditing = () => {
  isEditing.value = true
  beforeEditingSelectAll.value = selectAll.value
  beforeEditing.value = new Set(permissionsRaw.value)
}

const cancelEditing = () => {
  isEditing.value = false
  selectAll.value = beforeEditingSelectAll.value
  permissionsRaw.value = new Set(beforeEditing.value)
}

const defaultAccessProfiles = ['Admin', 'Gestor de Negócios', 'Operador de Loja']

onMounted(() => {
  flatPermissions()
  isAllSelected()
})

watch(
  groupPermissions,
  () => {
    flatPermissions()
    isAllSelected()
  },
  { deep: true }
)

function searchPermissions() {
  if (!allPermissions.value?.data) return
  if (!search.value) return allPermissions.value.data

  const searchTerm = search.value.toLowerCase()

  return Object.fromEntries(
    Object.entries(allPermissions.value.data)
      .map(([category, permissions]) => {
        const filtered = permissions.filter((p) => p.toLowerCase().includes(searchTerm))
        return [category, filtered]
      })
      .filter((values) => {
        const permissions = values[1]

        return permissions.length > 0
      })
  )
}
async function handleUpdateUserPermissions() {
  const permissions = Array.from(permissionsRaw.value)
  beforeEditing.value = new Set(permissionsRaw.value)
  isEditing.value = false

  await updateGroupPermission({
    companyId: Number(companyId),
    groupId: Number(groupId),
    screens: permissions
  })
}

function handleDeleteAccessprofile() {
  confirm.require({
    message: 'Deseja realmente excluir este perfil de acesso?',
    header: 'Deseja excluir este perfil de acesso?',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-[107px] !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Excluir',
      class:
        '!rounded-full !py-3 !px-3 !w-[107px] !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },

    accept: async () => {
      await deleteAccessProfile({
        companyId: Number(companyId),
        groupId: Number(groupId)
      })

      router.push(`/planogramas/perfis-de-acesso`)
    }
  })
}

function isAllSelected() {
  if (!allPermissions?.value?.data || !groupPermissions.value?.screensByModule) return

  const allPermisionsLength = Object.values(allPermissions?.value?.data)?.flat().length

  const permissionsLength = Object.values(groupPermissions.value.screensByModule)?.flat().length

  if (allPermisionsLength === permissionsLength) {
    selectAll.value = true
    return
  }

  selectAll.value = false
}

function flatPermissions() {
  if (!groupPermissions.value?.screensByModule) return
  Object.values(groupPermissions.value.screensByModule)
    ?.flat()
    .forEach((permission) => {
      permissionsRaw.value.add(permission)
    })
}

function selectAllPermissions(e: boolean) {
  if (defaultAccessProfiles.includes(groupName)) return

  selectAll.value = e

  if (e) {
    if (!allPermissions?.value?.data) return

    Object.values(allPermissions?.value?.data)
      ?.flat()
      .forEach((permission) => {
        permissionsRaw.value.add(permission)
      })
    return
  }

  permissionsRaw.value.clear()
}

function handleChangeUserStatus(groupId: number) {
  if (!accessProfiles.value) return
  const isActive = accessProfiles.value.isActive

  isActive
    ? handleInactiveUsers(groupId)
    : activeAccessProfile({ groupId, companyId: Number(companyId) })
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
      inactiveAccessProfile({ companyId: Number(companyId), groupId })
    }
  })
}
</script>

<template>
  <div class="pb-20">
    <Button class="!p-0 h-[24px]" link @click="router.back()">
      <i class="pi pi-arrow-left !text-[14px]"></i>
      <p class="underline font-medium">Voltar</p>
    </Button>
    <TopSection subtitle="Permissões" />
    <div
      class="bg-neutral-50 dark:bg-neutral-950 rounded-xl mb-8 p-8 flex justify-between content-end"
    >
      <div>
        <p class="">Nome do perfil de acesso</p>
        <InputText
          :value="groupName"
          readonly
          tabindex="-1"
          class="h-12 rounded-lg dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-950 text-neutral-500 font-light pl-5 max-w-[300px] min-w-[300px] mt-6 pointer-events-none"
        />
      </div>
      <div class="flex gap-4 mt-auto" v-if="!defaultAccessProfiles.includes(accessProfiles.name)">
        <p v-if="accessProfiles.isActive">Ativado</p>
        <p v-else>Desativado</p>
        <ToggleSwitch
          :model-value="accessProfiles.isActive"
          @click="() => handleChangeUserStatus(accessProfiles.id || 0)"
        />
      </div>
    </div>

    <div class="bg-neutral-50 dark:bg-neutral-950 rounded-xl">
      <div
        class="h-20 border-b border-neutral-100 dark:border-neutral-900 flex items-center gap-10 pl-10"
      >
        <div>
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
        <div
          class="flex gap-4 items-center"
          :class="{
            'cursor-not-allowed opacity-50':
              !isEditing || defaultAccessProfiles.includes(groupName),
            'cursor-pointer': isEditing && !defaultAccessProfiles.includes(groupName)
          }"
        >
          <Checkbox
            :model-value="selectAll"
            @update:model-value="
              (e) => {
                if (!isEditing || defaultAccessProfiles.includes(groupName)) return
                selectAllPermissions(e)
              }
            "
            binary
          />
          <p>Selecionar tudo</p>
        </div>
      </div>

      <div class="flex flex-col gap-5 pl-20 py-5">
        <div v-for="(permissions, category) in searchPermissions()" :key="category">
          <div class="flex items-center gap-2 mb-2">
            <p class="text-lg font-bold">{{ category }}</p>
          </div>
          <div class="pl-5">
            <div class="flex items-center gap-2 mb-1" v-for="(perm, idx) in permissions" :key="idx">
              <label
                class="flex items-center gap-2"
                :class="{
                  'cursor-not-allowed opacity-50':
                    !isEditing || defaultAccessProfiles.includes(groupName),
                  'cursor-pointer': isEditing && !defaultAccessProfiles.includes(groupName)
                }"
              >
                <Checkbox
                  :modelValue="permissionsRaw.has(perm)"
                  binary
                  @update:model-value="
                    () => {
                      if (defaultAccessProfiles.includes(groupName) || !isEditing) return

                      if (permissionsRaw.has(perm)) {
                        return permissionsRaw.delete(perm)
                      }

                      permissionsRaw.add(perm)
                    }
                  "
                />
                <span>{{ perm }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <BottomBar v-if="!defaultAccessProfiles.includes(groupName)">
      <div>
        <Button
          label="Excluir perfil"
          class="!rounded-full !w-[220px] !h-12 ml-auto flex items-center gap-2"
          icon="pi pi-info-circle"
          iconPos="right"
          :class="
            accessProfiles.usersCount > 0
              ? '!bg-transparent !border-neutral-600 '
              : '!bg-danger-400 !border-danger-400'
          "
          :pt="{
            icon: { class: 'text-neutral-900 dark:text-neutral-200 mt-[2px]' },
            label: { class: 'text-neutral-900 dark:text-neutral-200' }
          }"
          @click="handleDeleteAccessprofile"
          :disabled="accessProfiles.usersCount > 0"
          v-tooltip.top="
            accessProfiles.usersCount > 0
              ? 'Não é possível excluir um perfil de acesso que possui usuários vinculados.'
              : ''
          "
          v-if="!isEditing"
        />
      </div>

      <div>
        <Button
          label="Editar"
          class="!rounded-full !w-[220px] !h-12"
          @click="startEditing()"
          v-if="!isEditing"
        />
        <Button
          label="cancelar"
          @click="cancelEditing()"
          class="!rounded-full !w-[220px] !h-12 !bg-transparent !text-neutral-600 !border-neutral-500 mr-8"
          v-if="isEditing"
        />

        <Button
          label="Salvar"
          class="!rounded-full !w-[220px] !h-12"
          @click="handleUpdateUserPermissions"
          v-if="isEditing"
        />
      </div>
    </BottomBar>
  </div>

  <ConfirmDialog>
    <template #message="slotProps">
      <div class="flex gap-4 fill-danger-500 max-w-[400px] items-center mb-10">
        <i class="!text-[24px] pi pi-info-circle text-red-500" />
        <p>{{ slotProps?.message?.message }}</p>
      </div>
    </template>
  </ConfirmDialog>
</template>
