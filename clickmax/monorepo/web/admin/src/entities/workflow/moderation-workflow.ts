import type {
  GetClients2xx,
  GetClients2xxDataItem,
  GetClientsParams,
  GetProducts2xxDataItem,
  GetProductsBody,
  ListProjects2xxDataItemProject,
  ListProjectsParams,
} from '@clickmax/admin-sdk'
import { proxy, useSnapshot } from 'valtio'

interface Store {
  products: GetProducts2xxDataItem[]
  clients: GetClients2xx | undefined
  tableClients: string[]
  projects: ListProjects2xxDataItemProject[]
  productSelectedId: string
  projectSelectedId: string
  status: StatusType
  projectFilters: ListProjectsParams
  clientsFilters: GetClientsParams
  productsFilters: GetProductsBody
  allChecked: boolean
  visibleColumns: string[]
}

export type StatusType = 'pending' | 'refused' | 'blocked' | 'approved'

const store = proxy<Store>({
  products: [],
  clients: undefined,
  projects: [],
  tableClients: [],
  productSelectedId: '',
  projectSelectedId: '',
  status: 'pending',
  allChecked: false,
  projectFilters: {
    page: 1,
    perPage: 10,
    searchTerm: '',
    pending: true,
    approved: true,
    blocked: true,
    refused: true,
    order: undefined,
    column: undefined,
  },
  clientsFilters: {
    page: 1,
    perPage: 10,
    statusFilter: 'non-blocked',
    order: 'asc',
    searchTerm: undefined,
    column: undefined,
    makesSales: undefined,
    capturesLeads: undefined,
    hasOwnDomain: undefined,
    createsPages: undefined,
    sendsMessages: undefined,
    minRevenue: undefined,
    maxRevenue: undefined,
    minContacts: undefined,
    maxContacts: undefined,
    minEngagement: undefined,
    maxEngagement: undefined,
    subscribersSince: undefined,
    accessedAfter: undefined,
  },
  productsFilters: {
    page: 1,
    perPage: 10,
    orderBy: undefined,
    pendingModeration: false,
  },
  visibleColumns: [
    'checkbox',
    'Nome',
    'Telefone',
    'Faturamento',
    'Quantidade leads',
    'Funis criados',
    'Mensagens',
    'Números de acessos',
    'Status',
  ],
})

const actions = {
  addNextModerationProducts(products: GetProducts2xxDataItem[], selectedProductId: string) {
    const filterProduct = products.filter(
      (item: GetProducts2xxDataItem) => item.id !== selectedProductId,
    )
    store.productSelectedId = selectedProductId
    store.products = filterProduct
  },
  addNextModerationProjects(projects: ListProjects2xxDataItemProject[], selectedProjectId: string) {
    const filterProject = projects.filter(
      (item: ListProjects2xxDataItemProject) => item.id !== selectedProjectId,
    )
    store.projectSelectedId = selectedProjectId
    store.projects = filterProject
  },
  nextProduct() {
    if (store.products.length > 0) {
      actions.addNextModerationProducts(store.products, store.products[0]!.id)
    }
  },
  nextProject() {
    if (store.projects.length > 0) {
      actions.addNextModerationProjects(store.projects, store.projects[0]!.id)
    }
  },

  changeStatus(selectStatus: StatusType) {
    store.status = selectStatus
  },

  updateProjectFilters(newFilters: Partial<ListProjectsParams>) {
    store.projectFilters = {
      ...store.projectFilters,
      ...newFilters,
    }
  },
  removeProjectFilters(key: keyof ListProjectsParams) {
    const { [key]: _, ...rest } = store.projectFilters
    store.projectFilters = rest
  },

  updateClientsFilters(newFilters: Partial<GetClientsParams>) {
    store.clientsFilters = {
      ...store.clientsFilters,
      ...newFilters,
    }
  },
  removeClientsFilters(key: keyof GetClientsParams) {
    const { [key]: _, ...rest } = store.clientsFilters
    store.clientsFilters = rest
  },
  resetClientFilters() {
    store.clientsFilters = {
      page: 1,
      perPage: 10,
      order: 'asc',
      statusFilter: 'non-blocked',
      searchTerm: undefined,
      column: undefined,
      makesSales: undefined,
      capturesLeads: undefined,
      hasOwnDomain: undefined,
      createsPages: undefined,
      sendsMessages: undefined,
      minRevenue: undefined,
      maxRevenue: undefined,
      minContacts: undefined,
      maxContacts: undefined,
      minEngagement: undefined,
      maxEngagement: undefined,
      subscribersSince: undefined,
      accessedAfter: undefined,
    }
  },
  setTableClients: (id: string) => {
    const current = store.tableClients
    if (current.includes(id)) {
      return
    }
    store.tableClients.push(id)
  },
  setClients: (data: GetClients2xx) => {
    store.clients = data
  },
  setAllClients: (data?: GetClients2xxDataItem[]) => {
    if (data) {
      data.forEach((client, _) => {
        if (!store.tableClients.includes(client.contactInfo.id)) {
          store.tableClients.push(client.contactInfo.id)
        }
      })

      store.allChecked = true
    }
  },
  resetAllClients: () => {
    store.allChecked = false
    store.tableClients = []
  },
  removeClient: (id: string) => {
    store.tableClients = store.tableClients.filter((client) => client !== id)
  },
  setClientsFilters: (filters: Partial<GetClientsParams>) => {
    store.clientsFilters = {
      ...store.clientsFilters,
      ...filters,
    }
  },
  resetAllProducts: () => {
    store.allChecked = false
    store.tableClients = []
  },
  updateProductsFilters(newFilters: Partial<GetProductsBody>) {
    store.productsFilters = {
      ...store.productsFilters,
      ...newFilters,
    }
  },
  removeProductsFilters(key: keyof GetProductsBody) {
    const { [key]: _, ...rest } = store.productsFilters
    store.productsFilters.orderBy = rest
  },
  updateVisibleColumns(columns: string[]) {
    store.visibleColumns = columns
  },
}

export function useModeration() {
  const snapshot = useSnapshot(store)
  return { snapshot, actions }
}
