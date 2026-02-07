<script setup lang="ts">
import { h, computed } from 'vue'
import { FlexRender, type ColumnDef } from '@tanstack/vue-table'
import {
  ArrowUpDown,
  MoreHorizontal,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from 'lucide-vue-next'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input as UiInput } from '@/components/ui/input'
import { Label as UiLabel } from '@/components/ui/label'

import ConfirmDeleteDialog from '~/components/ui/confirm-delete/confirm-delete-dialog.vue'

import { useUserApi } from '~/composables/api/use-user-api'
import { useUserCrud } from '~/composables/user/use-user-crud'
import { copyEmail } from '~/composables/utils/use-copy-email'
import type { User } from '~/types/user'
import { useTable } from '~/composables/table/use-table-pagination-'

definePageMeta({
  breadcrumb: [{ label: 'Usuários', to: '/usuarios' }],
})

useHead({
  title: 'Usuarios',
})

const userApi = useUserApi()

const filtersRef = ref({ name: '', email: '', pagination: { pageIndex: 0, pageSize: 10 } })

const filters = computed(() => {
  return {
    name: filtersRef.value.name || undefined,
    email: filtersRef.value.email || undefined,
    page: filtersRef.value.pagination.pageIndex + 1,
    limit: filtersRef.value.pagination.pageSize,
  }
})

const { data: users, pending, refresh, execute: fetchUsers } = userApi.getUsers(filters)

const firstLoad = ref(true)

onMounted(() => {
  fetchUsers()
  firstLoad.value = false
})

const {
  isUserModalOpen,
  isUpdateDialogOpen,
  selectedUserForEdit,
  isViewDialogOpen,
  selectedUserToView,
  dialogOpen,
  selectedUser,
  isDeleting,
  askToDeleteUser,
  confirmDeleteUser,
  openUpdateDialog,
  openViewDialog,
} = useUserCrud(userApi)

async function handleDelete() {
  try {
    await confirmDeleteUser()
    await refresh()
  } catch (e) {
    console.error('Falha ao deletar usuário:', e)
  }
}

const columns: ColumnDef<User>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) =>
      h(Button, { variant: 'ghost', onClick: () => column.toggleSorting(column.getIsSorted() === 'asc') }, () => [
        'Nome',
        h(ArrowUpDown, { class: 'ml-2 h-4 w-4' }),
      ]),
    cell: ({ row }) => h('div', { class: 'font-medium' }, row.getValue('name')),
  },
  {
    accessorKey: 'email',
    header: ({ column }) =>
      h(Button, { variant: 'ghost', onClick: () => column.toggleSorting(column.getIsSorted() === 'asc') }, () => [
        'Email',
        h(ArrowUpDown, { class: 'ml-2 h-4 w-4' }),
      ]),
    cell: ({ row }) => h('div', row.getValue('email')),
  },
  {
    header: 'Nível de Permissão',
    accessorFn: (row) => row.roles?.name,
    id: 'role',
    cell: ({ row }) => h('div', row.getValue('role')),
  },
  {
    id: 'actions',
    enableHiding: false,
    cell: ({ row }) => {
      const user = row.original
      return h(
        'div',
        { class: 'relative text-right' },
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'ghost', class: 'h-8 w-8 p-0' }, () => h(MoreHorizontal, { class: 'h-4 w-4' })),
          ),
          h(DropdownMenuContent, { align: 'end' }, () => [
            h(DropdownMenuLabel, null, 'Ações'),
            h(DropdownMenuSeparator),
            h(DropdownMenuItem, { onClick: () => openViewDialog(user) }, 'Visualizar'),
            h(DropdownMenuItem, { onClick: () => openUpdateDialog(user) }, 'Editar'),
            h(DropdownMenuItem, { onClick: () => copyEmail(user.email ?? '') }, 'Copiar Email'),
            h(
              DropdownMenuItem,
              { class: 'text-red-600', onClick: () => askToDeleteUser(user.id, user.name) },
              'Deletar',
            ),
          ]),
        ]),
      )
    },
  },
]

const tableData = computed(() => users.value?.data ?? [])
const pageCount = computed(() => users.value?.totalPages ?? 0)

const { table } = useTable<User>({
  data: tableData,
  columns,
})
</script>

<template>
  <div class="mx-auto p-5">
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-3xl font-bold">Usuários</h1>
    </div>

    <div class="flex w-full items-center justify-between py-4">
      <div class="flex gap-2">
        <UiInput v-model="filtersRef.name" class="max-w-sm" placeholder="Pesquisar por nome..." />
        <UiInput v-model="filtersRef.email" class="max-w-sm" placeholder="Pesquisar por email..." />
        <UserAppDialogUserRegister v-model:open="isUserModalOpen" @user-added="refresh" />
      </div>
    </div>

    <div
      v-if="pending || firstLoad"
      class="flex flex-col items-center justify-center rounded-md border p-12 text-center"
    >
      <svg
        class="text-primary mb-4 h-8 w-8 animate-spin"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      <p class="text-lg font-medium">Carregando usuários...</p>
      <p class="text-muted-foreground">Por favor, aguarde um momento.</p>
    </div>

    <div v-else>
      <div class="rounded-md border">
        <UiTable>
          <UiTableHeader>
            <UiTableRow v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
              <UiTableHead v-for="header in headerGroup.headers" :key="header.id">
                <FlexRender
                  v-if="!header.isPlaceholder"
                  :render="header.column.columnDef.header"
                  :props="header.getContext()"
                />
              </UiTableHead>
            </UiTableRow>
          </UiTableHeader>
          <UiTableBody>
            <template v-if="table.getRowModel().rows?.length">
              <UiTableRow
                v-for="row in table.getRowModel().rows"
                :key="row.id"
                :data-state="row.getIsSelected() && 'selected'"
              >
                <UiTableCell v-for="cell in row.getVisibleCells()" :key="cell.id">
                  <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
                </UiTableCell>
              </UiTableRow>
            </template>
            <template v-else>
              <UiTableRow>
                <UiTableCell :colspan="columns.length" class="h-24 text-center">
                  Nenhum usuário encontrado.
                </UiTableCell>
              </UiTableRow>
            </template>
          </UiTableBody>
        </UiTable>
      </div>

      <div class="flex items-center justify-between px-2 py-4">
        <div class="text-muted-foreground flex-1 text-sm"></div>
        <div class="flex items-center gap-6">
          <div class="flex items-center gap-2">
            <UiLabel for="rows-per-page" class="text-sm font-medium">Linhas por página</UiLabel>
            <UiSelect
              :model-value="`${filtersRef.pagination.pageSize}`"
              @update:model-value="
                (value) => {
                  filtersRef.pagination.pageSize = Number(value)
                  filtersRef.pagination.pageIndex = 0
                }
              "
            >
              <UiSelectTrigger id="rows-per-page" class="w-20">
                <UiSelectValue :placeholder="String(users.limit)" />
              </UiSelectTrigger>
              <UiSelectContent side="top">
                <UiSelectItem v-for="size in [5, 10, 20, 30, 40]" :key="size" :value="`${size}`">{{
                  size
                }}</UiSelectItem>
              </UiSelectContent>
            </UiSelect>
          </div>
          <div class="flex w-fit items-center justify-center text-sm font-medium">
            Página {{ users?.page }} de {{ pageCount }}
          </div>
          <div class="flex items-center gap-2">
            <Button
              variant="outline"
              class="hidden h-8 w-8 p-0 lg:flex"
              :disabled="filtersRef.pagination.pageIndex === 0"
              @click="filtersRef.pagination.pageIndex = 0"
              ><ChevronsLeftIcon
            /></Button>
            <Button
              variant="outline"
              class="h-8 w-8 p-0"
              :disabled="filtersRef.pagination.pageIndex === 0"
              @click="filtersRef.pagination.pageIndex--"
              ><ChevronLeftIcon
            /></Button>
            <Button
              variant="outline"
              class="h-8 w-8 p-0"
              :disabled="filtersRef.pagination.pageIndex >= pageCount - 1"
              @click="filtersRef.pagination.pageIndex++"
              ><ChevronRightIcon
            /></Button>
            <Button
              variant="outline"
              class="hidden h-8 w-8 p-0 lg:flex"
              :disabled="filtersRef.pagination.pageIndex >= pageCount - 1"
              @click="filtersRef.pagination.pageIndex = pageCount - 1"
              ><ChevronsRightIcon
            /></Button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmDeleteDialog
      v-if="selectedUser"
      :open="dialogOpen"
      :name="selectedUser.name"
      :loading="isDeleting"
      @update:open="dialogOpen = $event"
      @cancel="dialogOpen = false"
      @confirm="handleDelete"
    />
    <UserAppDialogUserManage v-model:open="isUpdateDialogOpen" :user="selectedUserForEdit" @user-updated="refresh" />
    <UserAppDialogUserManage v-model:open="isViewDialogOpen" :user="selectedUserToView" :readonly="true" />
  </div>
</template>
