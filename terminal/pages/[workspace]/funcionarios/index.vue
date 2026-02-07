<script setup lang="ts">
import { ref, h, computed, onMounted } from 'vue'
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

import { definePageMeta } from '#imports'
import { useEmployeesApi } from '~/composables/api/use-employees-api'
import { useEmployeeCrud } from '~/composables/employee/use-employee-crud'
import { useTable } from '~/composables/table/use-table-pagination-'
import ConfirmDeleteDialog from '~/components/ui/confirm-delete/confirm-delete-dialog.vue'
import type { Employee } from '~/types/employee'
import { copyEmail } from '~/composables/utils/use-copy-email'

definePageMeta({
  breadcrumb: [
    {
      label: 'Funcionários',
      to: '/funcionarios',
    },
  ],
})

useHead({
  title: 'Funcionarios',
})

const employeesApi = useEmployeesApi()

const filtersRef = ref({ name: '', email: '', pagination: { pageIndex: 0, pageSize: 10 } })

const filters = computed(() => {
  return {
    name: filtersRef.value.name || undefined,
    email: filtersRef.value.email || undefined,
    page: filtersRef.value.pagination.pageIndex + 1,
    limit: filtersRef.value.pagination.pageSize,
  }
})

const { data: employees, pending, error, refresh, execute: fetchEmployees } = employeesApi.getEmployees(filters)

const firstLoad = ref(true)

onMounted(async () => {
  await fetchEmployees()
  firstLoad.value = false
})

const {
  isEmployeeModalOpen,
  isUpdateDialogOpen,
  selectedEmployeeForEdit,
  isViewDialogOpen,
  selectedEmployeeToView,
  dialogOpen,
  selectedEmployee,
  isDeleting,
  askToDeleteEmployee,
  confirmDeleteEmployee,
  openUpdateDialog,
  openViewDialog,
} = useEmployeeCrud(employeesApi)

async function handleDelete() {
  await confirmDeleteEmployee()
  await refresh()
}

const columns: ColumnDef<Employee>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) =>
      h(
        Button,
        {
          variant: 'ghost',
          onClick: () => column.toggleSorting(column.getIsSorted() === 'asc'),
        },
        () => ['Nome', h(ArrowUpDown, { class: 'ml-2 h-4 w-4' })],
      ),
    cell: ({ row }) => h('div', { class: 'font-medium' }, row.getValue('name')),
  },
  {
    header: 'Empresa',
    accessorFn: (row) => row.company?.name ?? 'Sem empresa',
    id: 'company',
    cell: ({ row }) => h('div', row.getValue('company')),
  },
  {
    accessorKey: 'email',
    header: ({ column }) =>
      h(
        Button,
        {
          variant: 'ghost',
          onClick: () => column.toggleSorting(column.getIsSorted() === 'asc'),
        },
        () => ['Email', h(ArrowUpDown, { class: 'ml-2 h-4 w-4' })],
      ),
    cell: ({ row }) => h('div', row.getValue('email')),
  },
  {
    accessorKey: 'registration',
    header: 'Matrícula',
    cell: ({ row }) => h('div', row.getValue('registration')),
  },
  {
    accessorKey: 'jobTitle',
    header: 'Cargo',
    cell: ({ row }) => h('div', row.getValue('jobTitle')),
  },
  {
    id: 'actions',
    enableHiding: false,
    cell: ({ row }) => {
      const employee = row.original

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
            h(DropdownMenuItem, { onClick: () => openViewDialog(employee) }, 'Visualizar'),
            h(DropdownMenuItem, { onClick: () => openUpdateDialog(employee) }, 'Editar'),
            h(DropdownMenuItem, { onClick: () => copyEmail(employee.email ?? '') }, 'Copiar Email'),
            h(
              DropdownMenuItem,
              { class: 'text-red-600', onClick: () => askToDeleteEmployee(employee.id, employee.name) },
              'Deletar',
            ),
          ]),
        ]),
      )
    },
  },
]

const tableData = computed(() => employees.value?.data ?? [])
const pageCount = computed(() => employees.value?.totalPages ?? 0)

const { table } = useTable<Employee>({
  data: tableData,
  columns,
})
</script>

<template>
  <div class="mx-auto p-5">
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-3xl font-bold">Funcionários</h1>
    </div>

    <div class="flex w-full items-center justify-between py-4">
      <div class="flex gap-2">
        <UiInput v-model="filtersRef.name" class="max-w-sm" placeholder="Pesquisar por nome..." />
        <UiInput v-model="filtersRef.email" class="ml-2 max-w-sm" placeholder="Pesquisar por email..." />
        <EmployeeAppDialogEmployeeRegister v-model:open="isEmployeeModalOpen" @employee-added="refresh" />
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
      <p class="text-lg font-medium">Carregando funcionários...</p>
      <p class="text-muted-foreground">Por favor, aguarde um momento.</p>
    </div>

    <div
      v-else-if="error"
      class="border-destructive bg-destructive/10 flex flex-col items-center justify-center rounded-md border p-12 text-center"
    >
      <h3 class="text-destructive text-lg font-bold">Ocorreu um erro!</h3>
      <p class="text-destructive/80 mt-2 mb-4">Não foi possível carregar a lista de funcionários.</p>
      <pre class="bg-destructive/20 mb-6 rounded-md p-2 text-xs">{{ error.data?.message || error.message }}</pre>
      <Button variant="destructive" @click="refresh"> Tentar Novamente </Button>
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
                  Nenhum funcionário encontrado.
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
              <UiSelectTrigger id="rows-per-page" class="w-20"
                ><UiSelectValue :placeholder="String(employees.limit)"
              /></UiSelectTrigger>
              <UiSelectContent side="top">
                <UiSelectItem v-for="size in [5, 10, 20, 30, 40]" :key="size" :value="`${size}`">{{
                  size
                }}</UiSelectItem>
              </UiSelectContent>
            </UiSelect>
          </div>
          <div class="flex w-fit items-center justify-center text-sm font-medium">
            Página {{ employees?.page }} de {{ pageCount }}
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
      v-if="selectedEmployee"
      :open="dialogOpen"
      :name="selectedEmployee.name"
      :loading="isDeleting"
      @update:open="dialogOpen = $event"
      @cancel="dialogOpen = false"
      @confirm="handleDelete"
    />
    <EmployeeAppDialogEmployeeManage
      v-model:open="isUpdateDialogOpen"
      :employee="selectedEmployeeForEdit"
      @employee-updated="refresh"
    />
    <EmployeeAppDialogEmployeeManage
      v-model:open="isViewDialogOpen"
      :employee="selectedEmployeeToView"
      :readonly="true"
    />
  </div>
</template>
