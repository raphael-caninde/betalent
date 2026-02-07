import * as Payments from '@/query/payments'
import { proxy } from 'valtio'

const state = proxy({
  showDashboard: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
    refetch: false,
  },
  dashboardFilters: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
    refetch: false,
  },
  showTransaction: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  showTransactionDrawer: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  showSellerBalance: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  showListDashboard: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
    meta: {
      pages: null,
      itens: null
    },
    refetch: false,
  },
  showListAffiliatesDashboard: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
    meta: {
      pages: null,
      itens: null
    },
    refetch: false,
  },
  listSellerWithdraws: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
    meta: {
      pages: null,
      itens: null
    },
    refetch: false,
  },
  withdrawSellerBalance: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  refundTransaction: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  cancelSubscription: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  requestCancelSubscription: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
})

export const salesActions = {
  async getDashboard ({ filters, projectId }) {
    state.showDashboard.isSuccess = false
    state.showDashboard.isLoading = true
    state.showDashboard.error = undefined

    const response = projectId ? await Payments.getDashboard({ ...filters, projectId }) : await Payments.getDashboard({ ...filters })

    if (response.error) {
      state.showDashboard.error = response.error
      state.showDashboard.isLoading = false
      state.showDashboard.firstLoading = false
      state.showDashboard.data = undefined

      return { isSuccess: false, error: state.showDashboard.error }
    }

    state.showDashboard.data = response
    state.showDashboard.isSuccess = true
    state.showDashboard.isLoading = false
    state.showDashboard.firstLoading = false
    state.showDashboard.refetch = false

    return { isSuccess: state.showDashboard.isSuccess, response }
  },
  async getDashboardList ({ table, subscriptionId, page = 1, perPage = 10, ...filters }) {
    state.showListDashboard.isSuccess = false
    state.showListDashboard.isLoading = true
    state.showListDashboard.error = undefined

    const requests = {
      affiliates: async () => await Payments.getDashboardListAffiliate({ ...filters, page, perPage }),
      products: async () => await Payments.getDashboardList({ ...filters, page, perPage }),
      subscriptions: async () => await Payments.getDashboardSubscriptionsList({ ...filters, page, perPage }),
      subscriptionTransactions: async () => await Payments.getDashboardList({ ...filters, subscriptionId, page, perPage })
    }

    const response = await requests[table]()

    if (response.error) {
      state.showListDashboard.error = response.error
      state.showListDashboard.isLoading = false
      state.showListDashboard.firstLoading = false
      state.showListDashboard.data = undefined

      return { isSuccess: false, error: state.showListDashboard.error }
    }

    state.showListDashboard.data = response.data

    state.showListDashboard.meta.pages = response.meta?.countPages
    state.showListDashboard.meta.itens = response.meta?.countItens
    state.showListDashboard.isSuccess = true
    state.showListDashboard.isLoading = false
    state.showListDashboard.firstLoading = false
    state.showListDashboard.refetch = false

    return { isSuccess: state.showListDashboard.isSuccess, response }
  },
  async getDashboardFilters () {
    state.dashboardFilters.isLoading = true
    state.dashboardFilters.isSuccess = false
    state.dashboardFilters.error = undefined

    const response = await Payments.getDashboardFilters()

    if (response.error) {
      state.dashboardFilters.error = response.error
      state.dashboardFilters.isLoading = false
      state.dashboardFilters.firstLoading = false
      state.dashboardFilters.data = undefined

      return { isSuccess: false, error: state.dashboardFilters.error }
    }

    state.dashboardFilters.data = response
    state.dashboardFilters.isSuccess = true
    state.dashboardFilters.isLoading = false
    state.dashboardFilters.firstLoading = false
    return { isSuccess: state.dashboardFilters.isSuccess, response }
  },
  async listSellerWithdraws ({ page = 1, perPage = 10 }) {
    state.listSellerWithdraws.isSuccess = false
    state.listSellerWithdraws.isLoading = true
    state.listSellerWithdraws.error = undefined

    const response = await Payments.listSellerWithdraws({ page, perPage })

    if (response.error) {
      state.listSellerWithdraws.error = response.error
      state.listSellerWithdraws.isLoading = false
      state.listSellerWithdraws.firstLoading = false
      state.listSellerWithdraws.data = undefined

      return { isSuccess: false, error: state.listSellerWithdraws.error }
    }

    state.listSellerWithdraws.data = response.data
    state.listSellerWithdraws.meta.pages = response.meta?.countPages
    state.listSellerWithdraws.meta.itens = response.meta?.countItens
    state.listSellerWithdraws.isSuccess = true
    state.listSellerWithdraws.isLoading = false
    state.listSellerWithdraws.firstLoading = false
    state.listSellerWithdraws.refetch = false

    return { isSuccess: state.listSellerWithdraws.isSuccess, response }
  },
  async getTransaction (id, type) {
    state.showTransaction.isSuccess = false
    state.showTransaction.isLoading = true
    state.showTransaction.error = undefined

    const response = type === 'subscription' ? await Payments.getSubscriptionDetails(id) : await Payments.getTransaction(id)

    if (response.error) {
      state.showTransaction.error = response.error
      state.showTransaction.isLoading = false
      state.showTransaction.firstLoading = false
      state.showTransaction.data = undefined

      return { isSuccess: false, error: state.showTransaction.error }
    }

    state.showTransaction.data = response
    state.showTransaction.isSuccess = true
    state.showTransaction.isLoading = false
    state.showTransaction.firstLoading = false
    return { isSuccess: state.showTransaction.isSuccess, response }
  },
  async getTransactionDrawer (id, type) {
    state.showTransactionDrawer.isSuccess = false
    state.showTransactionDrawer.isLoading = true
    state.showTransactionDrawer.error = undefined

    const response = type === 'subscription' ? await Payments.getSubscriptionDetails(id) : await Payments.getTransaction(id)

    if (response.error) {
      state.showTransactionDrawer.error = response.error
      state.showTransactionDrawer.isLoading = false
      state.showTransactionDrawer.firstLoading = false
      state.showTransactionDrawer.data = undefined

      return { isSuccess: false, error: state.showTransactionDrawer.error }
    }

    state.showTransactionDrawer.data = response
    state.showTransactionDrawer.isSuccess = true
    state.showTransactionDrawer.isLoading = false
    state.showTransactionDrawer.firstLoading = false
    return { isSuccess: state.showTransactionDrawer.isSuccess, response }
  },
  async getSellerBalance (projectId) {
    state.showSellerBalance.isSuccess = false
    state.showSellerBalance.isLoading = true
    state.showSellerBalance.error = undefined

    const response = await Payments.getSellerBalance(projectId)

    if (response.error) {
      state.showSellerBalance.error = response.error
      state.showSellerBalance.isLoading = false
      state.showSellerBalance.firstLoading = false
      state.showSellerBalance.data = undefined

      return { isSuccess: false, error: state.showSellerBalance.error }
    }

    state.showSellerBalance.data = response
    state.showSellerBalance.isSuccess = true
    state.showSellerBalance.isLoading = false
    state.showSellerBalance.firstLoading = false
    return { isSuccess: state.showSellerBalance.isSuccess, response }
  },
  async withdrawSellerBalance (value) {
    state.withdrawSellerBalance.isSuccess = false
    state.withdrawSellerBalance.isLoading = true
    state.withdrawSellerBalance.error = undefined

    const response = await Payments.withdrawSellerBalance(value)

    if (response.error) {
      state.withdrawSellerBalance.error = response.error
      state.withdrawSellerBalance.isLoading = false
      state.withdrawSellerBalance.firstLoading = false
      state.withdrawSellerBalance.data = undefined

      return { isSuccess: false, error: state.withdrawSellerBalance.error }
    }

    state.withdrawSellerBalance.data = response
    state.withdrawSellerBalance.isSuccess = true
    state.withdrawSellerBalance.isLoading = false
    state.withdrawSellerBalance.firstLoading = false
    state.showDashboard.refetch = true
    return { isSuccess: state.withdrawSellerBalance.isSuccess, response }
  },
  async refundTransaction (id) {
    state.refundTransaction.isSuccess = false
    state.refundTransaction.isLoading = true
    state.refundTransaction.error = undefined

    const response = await Payments.refundTransaction(id, {})

    if (response.error) {
      state.refundTransaction.error = response.error
      state.refundTransaction.isLoading = false
      state.refundTransaction.firstLoading = false
      state.refundTransaction.data = undefined

      return { isSuccess: false, error: state.refundTransaction.error }
    }

    state.refundTransaction.data = response
    state.refundTransaction.isSuccess = true
    state.refundTransaction.isLoading = false
    state.refundTransaction.firstLoading = false
    state.showListDashboard.refetch = true
    return { isSuccess: state.refundTransaction.isSuccess, response }
  },
  async cancelSubscription ({ id, cancelSubscriptionBody }) {
    state.cancelSubscription.isSuccess = false
    state.cancelSubscription.isLoading = true
    state.cancelSubscription.error = undefined

    const response = await Payments.cancelSubscription(id, cancelSubscriptionBody)

    if (response.error) {
      state.cancelSubscription.error = response.error
      state.cancelSubscription.isLoading = false
      state.cancelSubscription.firstLoading = false
      state.cancelSubscription.data = undefined

      return { isSuccess: false, error: state.cancelSubscription.error }
    }

    state.cancelSubscription.data = response
    state.cancelSubscription.isSuccess = true
    state.cancelSubscription.isLoading = false
    state.cancelSubscription.firstLoading = false
    state.showListDashboard.refetch = true
    return { isSuccess: state.cancelSubscription.isSuccess, response }
  },
  async requestCancelSubscription ({ cancelSubscriptionBody }) {
    state.requestCancelSubscription.isSuccess = false
    state.requestCancelSubscription.isLoading = true
    state.requestCancelSubscription.error = undefined

    const response = await Payments.requestSubscriptionCancellation(cancelSubscriptionBody)

    if (response.error) {
      state.requestCancelSubscription.error = response.error
      state.requestCancelSubscription.isLoading = false
      state.requestCancelSubscription.firstLoading = false
      state.requestCancelSubscription.data = undefined

      return { isSuccess: false, error: state.requestCancelSubscription.error }
    }

    state.requestCancelSubscription.data = response
    state.requestCancelSubscription.isSuccess = true
    state.requestCancelSubscription.isLoading = false
    state.requestCancelSubscription.firstLoading = false
    state.showListDashboard.refetch = true
    return { isSuccess: state.requestCancelSubscription.isSuccess, response }
  }
}

export { state as salesStore }
