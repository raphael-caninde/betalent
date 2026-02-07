<script setup lang="ts">
import { ref, h, computed, onMounted } from 'vue'
import { FlexRender, type ColumnDef } from '@tanstack/vue-table'

import {
  CalendarIcon,
  MoreHorizontal,
  CheckCircleIcon,
  XCircleIcon,
  FileTextIcon,
  ChevronLeftIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  TrafficCone,
} from 'lucide-vue-next'

import { Button } from '@/components/ui/button'
import { Badge as UiBadge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input as UiInput } from '@/components/ui/input'
import { Label as UiLabel } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RangeCalendar } from '@/components/ui/range-calendar'

import { definePageMeta } from '#imports'
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'

import { useTable } from '~/composables/table/use-table-pagination-'
import type { ServiceOrder } from '~/types/service-order'
import type { DateRange } from 'reka-ui'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'
import { ServiceTypeColorHex, ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'
import { useLoggedUserInfo } from '~/composables/user/use-logged-user-info'
import { useEmployeesApi } from '~/composables/api/use-employees-api'
import type { Employee } from '~/types/employee'
import { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import { useAreasApi } from '~/composables/api/use-areas-api'
import { useCompanyApi } from '~/composables/api/use-company-api'
import { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'

definePageMeta({
  breadcrumb: [
    {
      label: 'Serviços',
      to: '/servicos',
    },
  ],
})

useHead({
  title: 'Ordens de Serviço',
})
const { role } = useLoggedUserInfo()

const hotServiceApi = useServiceOrdersApi()
const employeesApi = useEmployeesApi()
const areasApi = useAreasApi()
const companyApi = useCompanyApi()

const dateRange = ref<DateRange>({
  start: undefined,
  end: undefined,
})
const pagination = ref({
  pageIndex: 0,
  pageSize: 10,
})

const statusFilter = ref<string | undefined>(undefined)
const serviceTypeFilter = ref<string | undefined>(undefined)
const serviceClassification = ref<string | undefined>(undefined)
const osNumberFilter = ref('')
const responsibleIdFilter = ref<string | undefined>(undefined)
const criticalLevelFilter = ref<string | undefined>(undefined)
const areasFilter = ref<string | undefined>(undefined)
const companiesFilter = ref<string[] | undefined>([])
const risksFilter = ref<string | undefined>(undefined)

const filters = computed(() => {
  return {
    start: dateRange.value.start ? dateRange.value.start.toString().split('T')[0] : undefined,
    end: dateRange.value.end ? dateRange.value.end.toString().split('T')[0] : undefined,
    status: statusFilter.value,
    type: serviceTypeFilter.value,
    classification: serviceClassification.value,
    os: osNumberFilter.value || undefined,
    responsible: responsibleIdFilter.value || undefined,
    companies: companiesFilter.value || [],
    level: criticalLevelFilter.value || undefined,
    page: pagination.value.pageIndex + 1,
    limit: pagination.value.pageSize,
    risks: risksFilter.value || undefined,
  }
})

const {
  data: serviceOrderResponse,
  pending,
  error,
  refresh,
  execute: fetchServiceOrders,
} = hotServiceApi.getServiceOrders(filters)
const { data: employees, execute: fetchEmployees } = employeesApi.getEmployees()
const { data: areas, execute: fetchAreas } = areasApi.getAreas()
const { data: companies } = companyApi.getCompanies()

const firstLoad = ref(true)

onMounted(async () => {
  await fetchServiceOrders()
  await fetchEmployees()
  await fetchAreas()
  firstLoad.value = false
})

const route = useRoute()
const workspaceSlug = computed(() => route.params.workspace as string)

function goToCreateServicePage() {
  navigateTo(`/${workspaceSlug.value}/servicos/criar`)
}

const columns: ColumnDef<ServiceOrder>[] = [
  {
    accessorKey: 'number',
    header: 'PT Nº',
    size: 80,
    cell: ({ row }) => h('div', { class: 'font-mono flex flex-col items-center' }, row.getValue('number')),
  },
  {
    accessorKey: 'code',
    header: 'Nota OS N°',
    size: 80,
    cell: ({ row }) => h('div', { class: 'font-mono block max-w-20 truncate' }, row.getValue('code')),
  },
  {
    accessorKey: 'serviceType',
    header: () => {
      const statuses = Object.values(ServiceTypeEnum)
      return h('div', { class: 'flex items-center' }, [
        h('span', 'Tipo de Serviço'),
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'ghost', class: 'h-8 w-8 p-0 ml-2' }, () => h(ChevronDownIcon, { class: 'h-4 w-4' })),
          ),
          h(DropdownMenuContent, { align: 'start' }, [
            ...statuses.map((status) =>
              h(DropdownMenuItem, { class: 'font-normal', onClick: () => (serviceTypeFilter.value = status) }, status),
            ),
            h(
              DropdownMenuItem,
              { class: 'text-red-500 font-bold', onClick: () => (serviceTypeFilter.value = undefined) },
              'Limpar Filtro',
            ),
          ]),
        ]),
      ])
    },
    cell: ({ row }) => {
      const type = row.getValue('serviceType') as string
      let badgeClass = 'bg-gray-100 text-gray-900'
      let iconColor = '#6b7280'
      if (type.includes('QUENTE')) {
        badgeClass = 'bg-red-100 text-red-800'
        iconColor = '#ef4444'
      } else if (type.includes('FRIO')) {
        badgeClass = 'bg-blue-100 text-blue-800'
        iconColor = '#3b82f6'
      }
      return h(
        'div',
        { class: 'flex justify-center' },
        h(UiBadge, { variant: 'default', class: `flex items-center justify-center gap-1.5 ${badgeClass}` }, () => [
          h(TrafficCone, { color: iconColor, class: 'h-4 w-4' }),
        ]),
      )
    },
  },
  {
    accessorKey: 'status',
    header: () => {
      const statuses = Object.values(ServiceOrderStatusEnum)
      return h('div', { class: 'flex items-center' }, [
        h('span', 'Status'),
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'ghost', class: 'h-8 w-8 p-0 ml-2' }, () => h(ChevronDownIcon, { class: 'h-4 w-4' })),
          ),
          h(DropdownMenuContent, { align: 'start' }, [
            ...statuses.map((status) =>
              h(DropdownMenuItem, { class: 'font-normal', onClick: () => (statusFilter.value = status) }, status),
            ),
            h(
              DropdownMenuItem,
              { class: 'text-red-500 font-bold', onClick: () => (statusFilter.value = undefined) },
              'Limpar Filtro',
            ),
          ]),
        ]),
      ])
    },
    cell: ({ row }) => {
      type StatusType =
        | 'EM ANDAMENTO'
        | 'SOLICITACÃO'
        | 'REPROVADO'
        | 'AGUARDANDO APROVAÇÃO'
        | 'SUSPENSA'
        | 'FINALIZADA'
        | 'PRECISA DE REVALIDAÇÃO'
        | 'AGUARDANDO ANEXO DE DEVOLUÇÃO'
      const status = row.getValue('status') as StatusType
      const statusMap = {
        'EM ANDAMENTO': { class: 'border-green-500 text-green-500', icon: CheckCircleIcon },
        SOLICITACÃO: { class: 'border-yellow-500 text-yellow-500', icon: FileTextIcon },
        REPROVADO: { class: 'border-red-500 text-red-500', icon: XCircleIcon },
        'AGUARDANDO APROVAÇÃO': { class: 'border-blue-500 text-blue-500', icon: FileTextIcon },
        SUSPENSA: { class: 'border-gray-500 text-gray-500', icon: FileTextIcon },
        FINALIZADA: { class: 'border-purple-500 text-purple-500', icon: CheckCircleIcon },
        'PRECISA DE REVALIDAÇÃO': { class: 'border-orange-500 text-orange-500', icon: FileTextIcon },
        'AGUARDANDO ANEXO DE DEVOLUÇÃO': { class: 'border-pink-500 text-pink-500', icon: FileTextIcon },
      }
      const config = statusMap[status] || { class: 'border-gray-400 text-gray-500', icon: FileTextIcon }
      return h(UiBadge, { variant: 'outline', class: `whitespace-nowrap ${config.class}` }, () => [
        h(config.icon, { class: 'h-4 w-4 mr-1.5' }),
        h('span', status),
      ])
    },
  },
  {
    accessorKey: 'risksInvolved',
    accessorFn: (row) => row.risksInvolved || 'Não especificado',
    header: () => {
      const risks = Object.values(ServiceTypeEnum)

      return h('div', { class: 'flex items-center' }, [
        h('span', 'Riscos Adicionais'),
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'ghost', class: 'h-8 w-8 p-0 ml-2' }, () => h(ChevronDownIcon, { class: 'h-4 w-4' })),
          ),
          h(DropdownMenuContent, { align: 'start', class: 'w-72 max-h-72 overflow-y-auto' }, () => [
            ...risks.map((risk) =>
              h(
                DropdownMenuItem,
                {
                  key: risk,
                  class: risksFilter.value === risk ? 'bg-accent text-accent-foreground font-semibold' : '',
                  onSelect: async (e: Event) => {
                    e.preventDefault()
                    e.stopPropagation()
                    risksFilter.value = risk
                    pagination.value.pageIndex = 0
                    await fetchServiceOrders()
                  },
                },
                risk,
              ),
            ),
            h(
              DropdownMenuItem,
              { class: 'text-red-500 font-bold', onClick: () => (risksFilter.value = undefined) },
              'Limpar Filtro',
            ),
          ]),
        ]),
      ])
    },
    cell: ({ row }) => {
      const risks = row.getValue('risksInvolved') as ServiceTypeEnum[]

      return h(
        'div',
        { class: 'flex items-center gap-2 flex-wrap' },
        risks.map((risk) =>
          h(
            'div',
            {
              class: 'flex items-center gap-1',
            },
            [
              h('span', {
                class: 'inline-block size-3 rounded-full',
                style: {
                  backgroundColor: ServiceTypeColorHex[risk],
                },
              }),
              h('span', { class: 'text-xs whitespace-nowrap' }, risk),
            ],
          ),
        ),
      )
    },
  },
  {
    header: 'Etapa Atual',
    accessorFn: (row) => {
      if (row.status === 'FINALIZADA') return 'Encerrada'
      if (row.status === 'EM ANDAMENTO') return 'Em Execução'
      return row.serviceOrderSteps.find((step) => step.isCurrent)?.step?.description || 'Não Especificado'
    },
    cell: ({ row }) => {
      const status = row.original.status
      let etapa = ''
      if (status === 'FINALIZADA') {
        etapa = 'Encerrada'
      } else if (status === 'EM ANDAMENTO') {
        etapa = 'Em Execução'
      } else if (status === 'AGUARDANDO ANEXO DE DEVOLUÇÃO') {
        etapa = 'Manutenção '
      } else {
        etapa = row.original.serviceOrderSteps.find((step) => step.isCurrent)?.step?.description || 'Em Execução'
      }
      let badgeClass = 'bg-blue-100 text-blue-800'
      if (etapa === 'Manutenção') badgeClass = 'bg-sky-100 text-sky-800'
      else if (etapa === 'Operacional') badgeClass = 'bg-orange-100 text-orange-800'
      else if (etapa === 'Segurança-Líder') badgeClass = 'bg-yellow-100 text-yellow-800'
      else if (etapa === 'Coordenação/Gerência') badgeClass = 'bg-purple-100 text-purple-800'
      else if (etapa === 'Segurança–TST') badgeClass = 'bg-red-100 text-red-800'
      else if (etapa === 'Encerrada') badgeClass = 'bg-gray-200 text-gray-800'
      else if (etapa === 'Em Execução') badgeClass = 'bg-green-100 text-green-800'
      return h(UiBadge, { variant: 'default', class: `max-w-xs truncate ${badgeClass}` }, () => etapa)
    },
  },
  {
    id: 'responsible',
    accessorFn: (row) => row.createdBy?.name || 'Não especificado',
    header: () =>
      h('div', { class: 'flex items-center' }, [
        h('span', 'Responsável'),
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'ghost', class: 'h-8 w-8 p-0 ml-2' }, () => h(ChevronDownIcon, { class: 'h-4 w-4' })),
          ),
          h(DropdownMenuContent, { align: 'start', class: 'w-72' }, () => [
            ...(employees.value.data || []).map((emp: Employee) =>
              h(
                DropdownMenuItem,
                {
                  key: emp.id,
                  class: responsibleIdFilter.value === emp.id ? 'bg-accent text-accent-foreground font-semibold' : '',
                  onSelect: async (e: Event) => {
                    e.preventDefault()
                    e.stopPropagation()
                    responsibleIdFilter.value = emp.id
                    pagination.value.pageIndex = 0
                    await fetchServiceOrders()
                  },
                },
                emp.name,
              ),
            ),
            h(
              DropdownMenuItem,
              { class: 'text-red-500 font-bold', onClick: () => (responsibleIdFilter.value = '') },
              'Limpar Filtro',
            ),
          ]),
        ]),
      ]),
    cell: ({ row }) => h('div', row.original.createdBy?.name || 'Não especificado'),
  },
  {
    accessorKey: 'createdAt',
    header: () =>
      h('div', { class: 'flex items-center' }, [
        h('span', 'Data de Abertura'),

        h(Popover, null, () => [
          h(PopoverTrigger, { asChild: true }, () =>
            h(Button, { variant: 'outline', class: 'ml-2 h-8 w-8 p-0' }, () => h(CalendarIcon, { class: 'h-4 w-4' })),
          ),
          h(PopoverContent, { class: 'w-auto p-0', align: 'start' }, () => [
            h(RangeCalendar, {
              modelValue: dateRange.value,
              'onUpdate:modelValue': (v) => (dateRange.value = v),
            }),

            h(
              'div',
              { class: 'p-2 border-t' },
              h(
                Button,
                {
                  variant: 'outline',
                  class: 'w-full justify-center',
                  onClick: () => {
                    dateRange.value = { start: undefined, end: undefined }
                  },
                },
                'Limpar Filtro',
              ),
            ),
          ]),
        ]),
      ]),
    cell: ({ row }) =>
      h('div', { class: 'text-center w-full' }, new Date(row.getValue('createdAt')).toLocaleDateString()),
  },
  {
    accessorKey: 'activityClassification',
    header: () => {
      const classifications = Object.values(ActivityClassificationEnum)

      return h('div', { class: 'flex items-center' }, [
        h('span', 'Classificação'),
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'ghost', class: 'h-8 w-8 p-0 ml-2' }, () => h(ChevronDownIcon, { class: 'h-4 w-4' })),
          ),
          h(DropdownMenuContent, { align: 'start' }, [
            ...classifications.map((classification) =>
              h(
                DropdownMenuItem,
                { class: 'font-normal', onClick: () => (serviceClassification.value = classification) },
                classification,
              ),
            ),
            h(
              DropdownMenuItem,
              { class: 'text-red-500 font-bold', onClick: () => (serviceClassification.value = undefined) },
              'Limpar Filtro',
            ),
          ]),
        ]),
      ])
    },
    cell: ({ row }) => {
      const critical = row.original.activityClassification
      return h(
        UiBadge,
        {
          variant: 'default',
          class: `${critical ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'} block max-w-45 truncate`,
        },
        () => critical || 'Não',
      )
    },
  },
  {
    id: 'Local',
    accessorFn: (row) => row.area?.name || 'Não especificado',
    header: () =>
      h('div', { class: 'flex items-center' }, [
        h('span', 'Local'),
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'ghost', class: 'h-8 w-8 p-0 ml-2' }, () => h(ChevronDownIcon, { class: 'h-4 w-4' })),
          ),
          h(DropdownMenuContent, { align: 'start' }, () => [
            ...(areas.value.data || []).map((local) =>
              h(
                DropdownMenuItem,
                {
                  key: local.id,
                  class: responsibleIdFilter.value === local.id ? 'bg-accent text-accent-foreground font-semibold' : '',
                  onSelect: async (e: Event) => {
                    e.preventDefault()
                    e.stopPropagation()
                    responsibleIdFilter.value = local.id
                    pagination.value.pageIndex = 0
                    await fetchServiceOrders()
                  },
                },
                local.name,
              ),
            ),
            h(
              DropdownMenuItem,
              { class: 'text-red-500 font-bold', onClick: () => (areasFilter.value = '') },
              'Limpar Filtro',
            ),
          ]),
        ]),
      ]),
    cell: ({ row }) => h('div', row.original.area?.name || 'Não especificado'),
  },
  {
    id: 'Empresas',
    accessorFn: (row) => row.companies?.map((c: any) => c.company.name).join(', ') || 'Não especificado',
    header: () =>
      h('div', { class: 'flex items-center' }, [
        h('span', 'Empresas'),
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'ghost', class: 'h-8 w-8 p-0 ml-2' }, () => h(ChevronDownIcon, { class: 'h-4 w-4' })),
          ),
          h(DropdownMenuContent, { align: 'start', class: 'w-72 max-h-72 overflow-y-auto' }, () => [
            ...(companies.value || []).map((company) =>
              h(
                DropdownMenuItem,
                {
                  key: company.id,
                  class: companiesFilter.value?.includes(company.id)
                    ? 'bg-accent text-accent-foreground font-semibold'
                    : '',
                  onSelect: async (e: Event) => {
                    e.preventDefault()
                    e.stopPropagation()

                    const idx = companiesFilter.value?.indexOf(company.id)
                    if (idx === -1 || idx === undefined) {
                      companiesFilter.value?.push(company.id)
                    } else {
                      companiesFilter.value?.splice(idx, 1)
                    }
                    pagination.value.pageIndex = 0
                    await fetchServiceOrders()
                  },
                },
                [
                  h('div', { class: 'flex items-center gap-2' }, [
                    h('input', {
                      type: 'checkbox',
                      checked: companiesFilter.value?.includes(company.id),
                      class: 'h-3.5 w-3.5 rounded border-gray-400',
                    }),
                    h('span', company.name),
                  ]),
                ],
              ),
            ),
            h(
              DropdownMenuItem,
              { class: 'text-red-500 font-bold', onClick: () => (companiesFilter.value = []) },
              'Limpar Filtro',
            ),
          ]),
        ]),
      ]),
    cell: ({ row }) =>
      h(
        'div',
        { class: 'flex flex-wrap max-w-xs' },
        row.original.companies?.length
          ? row.original.companies.flatMap((c: any, i: number, arr: any[]) => [
              h('span', c.company.name),
              i < arr.length - 1 ? h('span', { class: 'mx-1' }, ' - ') : null,
            ])
          : [h('span', 'Não especificado')],
      ),
  },
  {
    id: 'criticalLevel',
    accessorKey: 'criticalLevel',
    header: () =>
      h('div', { class: 'flex items-center' }, [
        h('span', 'Nível de Risco'),
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'ghost', class: 'h-8 w-8 p-0 ml-2' }, () => h(ChevronDownIcon, { class: 'h-4 w-4' })),
          ),
          h(DropdownMenuContent, { align: 'start', class: 'w-72' }, () => [
            Object.values(CriticalLevelEnum).map((nivel) =>
              h(
                DropdownMenuItem,
                {
                  key: nivel,
                  checked: criticalLevelFilter.value === nivel,
                  onSelect: async (e: Event) => {
                    e.preventDefault()
                    e.stopPropagation()
                    criticalLevelFilter.value = nivel
                    pagination.value.pageIndex = 0
                    await fetchServiceOrders()
                  },
                },
                nivel,
              ),
            ),
            h(
              DropdownMenuItem,
              { class: 'text-red-500 font-bold', onClick: () => (criticalLevelFilter.value = undefined) },
              'Limpar Filtro',
            ),
          ]),
        ]),
      ]),
    cell: ({ row }) => {
      const nivel = row.getValue('criticalLevel') as string
      let badgeClass = 'bg-gray-100 text-gray-800'
      if (nivel.includes('NÍVEL 1')) badgeClass = 'bg-yellow-100 text-yellow-800'
      else if (nivel.includes('NÍVEL 2')) badgeClass = 'bg-orange-100 text-orange-800'
      else if (nivel.includes('NÍVEL 3')) badgeClass = 'bg-red-100 text-red-800'

      return h(
        UiBadge,
        { variant: 'default', class: `whitespace-nowrap ${badgeClass} block max-w-40 truncate` },
        () => nivel || 'Não especificado',
      )
    },
  },
  {
    id: 'actions',
    enableHiding: false,
    cell: ({ row }) => {
      const serviceOrder = row.original as ServiceOrder
      return h(
        'div',
        { class: 'relative text-right', onClick: (e: MouseEvent) => e.stopPropagation() },
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h(Button, { variant: 'outline', class: 'h-8 w-8 p-0' }, () => h(MoreHorizontal, { class: 'h-4 w-4' })),
          ),
          h(DropdownMenuContent, { align: 'end' }, () => [
            h(DropdownMenuLabel, null, 'Ações'),
            h(
              DropdownMenuItem,
              { onClick: () => navigateTo(`/${workspaceSlug.value}/servicos/${serviceOrder.id}`) },
              'Visualizar Detalhes',
            ),
          ]),
        ]),
      )
    },
  },
]

const tableData = computed(() => serviceOrderResponse.value?.data ?? [])
const pageCount = computed(() => serviceOrderResponse.value?.totalPages ?? 0)

const { table } = useTable<ServiceOrder>({
  data: tableData,
  columns,
})

function handleClearAllFilters() {
  statusFilter.value = undefined
  serviceTypeFilter.value = undefined
  serviceClassification.value = undefined
  responsibleIdFilter.value = undefined
  criticalLevelFilter.value = undefined
  areasFilter.value = undefined
  risksFilter.value = undefined
  dateRange.value = { start: undefined, end: undefined }
  pagination.value.pageIndex = 0
  companiesFilter.value = []
}
</script>

<template>
  <div class="mx-auto p-5">
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-3xl font-bold">Ordens de Serviço</h1>
    </div>

    <div class="flex items-center gap-2 py-4">
      <UiInput v-model="osNumberFilter" class="max-w-sm" placeholder="Pesquisar por PT Nº ou NOTA OS N°..." />
      <UiButton
        v-if="role === 'MAINTENANCE' || role === 'ADMINISTRATOR'"
        variant="default"
        @click="goToCreateServicePage"
      >
        Novo Serviço
      </UiButton>
      <UiButton variant="destructive" @click="handleClearAllFilters"> Limpar Filtros</UiButton>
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
      <p class="text-lg font-medium">Carregando ordens de serviço...</p>
      <p class="text-muted-foreground">Por favor, aguarde um momento.</p>
    </div>

    <div
      v-else-if="error"
      class="border-destructive bg-destructive/10 flex flex-col items-center justify-center rounded-md border p-12 text-center"
    >
      <h3 class="text-destructive text-lg font-bold">Ocorreu um erro!</h3>
      <p class="text-destructive/80 mt-2 mb-4">Não foi possível carregar a lista de ordens de serviço.</p>
      <pre class="bg-destructive/20 mb-6 rounded-md p-2 text-xs">{{ error?.data?.message || error?.message }}</pre>
      <UiButton variant="destructive" @click="refresh"> Tentar Novamente </UiButton>
    </div>

    <div v-else>
      <div class="w-full overflow-x-auto rounded-md border">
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
                class="cursor-pointer"
                @click="navigateTo(`/${workspaceSlug}/servicos/${row.original.id}`)"
              >
                <UiTableCell v-for="cell in row.getVisibleCells()" :key="cell.id">
                  <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
                </UiTableCell>
              </UiTableRow>
            </template>
            <template v-else>
              <UiTableRow>
                <UiTableCell :colspan="columns.length" class="h-24 text-center">
                  Nenhuma ordem de serviço encontrada.
                </UiTableCell>
              </UiTableRow>
            </template>
          </UiTableBody>
        </UiTable>

        <div class="flex items-center justify-between px-2 py-4">
          <div class="text-muted-foreground flex-1 text-sm"></div>
          <div class="flex items-center gap-6">
            <div class="flex items-center gap-2">
              <UiLabel for="rows-per-page" class="text-sm font-medium">Linhas por página</UiLabel>
              <UiSelect
                :model-value="`${pagination.pageSize}`"
                @update:model-value="
                  (value) => {
                    pagination.pageSize = Number(value)
                    pagination.pageIndex = 0
                  }
                "
              >
                <UiSelectTrigger id="rows-per-page" class="w-20"
                  ><UiSelectValue :placeholder="`${table.getState().pagination.pageSize}`"
                /></UiSelectTrigger>
                <UiSelectContent side="top">
                  <UiSelectItem v-for="size in [5, 10, 20, 30, 40]" :key="size" :value="`${size}`">{{
                    size
                  }}</UiSelectItem>
                </UiSelectContent>
              </UiSelect>
            </div>
            <div class="flex w-fit items-center justify-center text-sm font-medium">
              Página {{ serviceOrderResponse?.page }} de {{ pageCount }}
            </div>
            <div class="flex items-center gap-2">
              <UiButton
                variant="outline"
                class="hidden h-8 w-8 p-0 lg:flex"
                :disabled="pagination.pageIndex === 0"
                @click="pagination.pageIndex = 0"
                ><ChevronsLeftIcon class="h-4 w-4"
              /></UiButton>
              <UiButton
                variant="outline"
                class="h-8 w-8 p-0"
                :disabled="pagination.pageIndex === 0"
                @click="pagination.pageIndex--"
                ><ChevronLeftIcon class="h-4 w-4"
              /></UiButton>
              <UiButton
                variant="outline"
                class="h-8 w-8 p-0"
                :disabled="pagination.pageIndex >= pageCount - 1"
                @click="pagination.pageIndex++"
                ><ChevronRightIcon class="h-4 w-4"
              /></UiButton>
              <UiButton
                variant="outline"
                class="hidden h-8 w-8 p-0 lg:flex"
                :disabled="pagination.pageIndex >= pageCount - 1"
                @click="pagination.pageIndex = pageCount - 1"
                ><ChevronsRightIcon class="h-4 w-4"
              /></UiButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
