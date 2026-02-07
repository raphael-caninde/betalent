import { Readable } from 'node:stream'
import { tp } from '@clickmax/api-utils'
import {
  AppDashboardQuerystring,
  AppDashboardResponse,
  DashboardListAffiliateQuerystring,
  DashboardListAffiliateResponse,
  DashboardListQuerystring,
  DashboardListResponse,
  DashboardMySalesExportCsv,
  DashboardMySalesQuerystring,
  DashboardMySalesResponse,
  DashboardQuerystring,
  DashboardResponse,
  DashboardSubscriptionsListResponse,
  getDashboardFilters,
  getFilterDates,
} from '@clickmax/payments-core'

export const DashboardRoutes = tp(async (scope) => {
  scope.get(
    '/dashboard',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Dashboard'],
        operationId: 'getDashboard',
        querystring: DashboardQuerystring,
        response: {
          '2xx': DashboardResponse,
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { range, status, projectId, productId, client } = request.query
      const { filterDate, lastTransactionFilterDate } = getFilterDates(range)

      const [{ balance, accountBalance }, transactions] = await Promise.all([
        this.paymentsServices.seller.getBalance(ownerId),
        this.paymentsServices.transaction.getTransactionsMetrics({
          ownerId,
          filterDate,
          lastTransactionFilterDate,
          range,
          status,
          projectId,
          productId,
          client,
        }),
      ])

      return {
        ...transactions,
        balance,
        accountBalance,
      }
    },
  )

  scope.get(
    '/dashboard/app',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Dashboard'],
        operationId: 'getAppDashboard',
        querystring: AppDashboardQuerystring,
        response: {
          '2xx': AppDashboardResponse,
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { range = '30days', status = 'all' } = request.query

      const periods = {
        '30days': 30,
        '60days': 60,
        '90days': 90,
      }
      const filterDate = new Date()
      filterDate.setDate(filterDate.getDate() - periods[range])

      const lastTransactionFilterDate = new Date()
      lastTransactionFilterDate.setDate(lastTransactionFilterDate.getDate() - periods[range] * 2)

      return await this.paymentsServices.transaction.getTransactionsMetricsApp({
        ownerId,
        filterDate,
        lastTransactionFilterDate,
        range,
        status,
      })
    },
  )

  scope.get(
    '/dashboard/subscriptions',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Dashboard'],
        operationId: 'getDashboardSubscriptionsList',
        querystring: DashboardListQuerystring,
        response: {
          '2xx': DashboardSubscriptionsListResponse,
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { range, status, projectId, productId, client, column, order } = request.query
      const filterDate = new Date()

      if (range !== 'all') {
        const periods = {
          month: 30,
          twoWeeks: 15,
          oneWeek: 7,
          yesterday: 2,
          today: 1,
        }
        filterDate.setDate(filterDate.getDate() - periods[range])
      }
      return this.paymentsServices.subscription.getSubscriptionsWithOffers(
        ownerId,
        { perPage: request.query.perPage, page: request.query.page },
        { range, filterDate, status, projectId, productId, client, column, order },
      )
    },
  )

  scope.get(
    '/dashboard/list',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Dashboard'],
        operationId: 'getDashboardList',
        querystring: DashboardListQuerystring,
        response: {
          '2xx': DashboardListResponse,
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { range, status, projectId, productId, column, order, client, subscriptionId } =
        request.query

      const filterDate = new Date()

      if (range !== 'all') {
        const periods = {
          month: 30,
          twoWeeks: 15,
          oneWeek: 7,
          yesterday: 2,
          today: 1,
        }
        filterDate.setDate(filterDate.getDate() - periods[range])
      }

      return this.paymentsServices.transaction.getTransactionsWithOffers(
        ownerId,
        { perPage: request.query.perPage, page: request.query.page },
        { range, filterDate, status, projectId, productId, client, column, order },
        subscriptionId,
      )
    },
  )

  scope.get(
    '/dashboard/list-affiliates',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Dashboard'],
        operationId: 'getDashboardListAffiliate',
        querystring: DashboardListAffiliateQuerystring,
        response: {
          '2xx': DashboardListAffiliateResponse,
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { range, status, projectId, productId, client, order, column } = request.query

      const filterDate = new Date()

      if (range !== 'all') {
        const periods = {
          month: 30,
          twoWeeks: 15,
          oneWeek: 7,
          yesterday: 2,
          today: 1,
        }
        filterDate.setDate(filterDate.getDate() - periods[range])
      }

      return this.paymentsServices.transaction.getTransactionsWithOffersAffiliate(
        ownerId,
        { perPage: request.query.perPage, page: request.query.page },
        { range, filterDate, status, projectId, productId, client, order, column },
      )
    },
  )

  scope.get(
    '/dashboard/filters',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Dashboard'],
        operationId: 'getDashboardFilters',
        response: {
          '2xx': getDashboardFilters,
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      return this.paymentsServices.dashboard.getDashboardFilters(ownerId)
    },
  )

  scope.post(
    '/dashboard/my-sales',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Dashboard'],
        operationId: 'getDashboardMySales',
        body: DashboardMySalesQuerystring,
        response: {
          '2xx': DashboardMySalesResponse,
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      return this.paymentsServices.transaction.getTransactionsMySales(ownerId, request.body)
    },
  )

  scope.post(
    '/dashboard/my-sales/csv',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Dashboard'],
        operationId: 'exportCsvDashboardMySales',
        body: DashboardMySalesExportCsv,
      },
    },
    async function (req, res) {
      const { id: ownerId } = req.session.user

      return res
        .header('content-type', 'text/csv')
        .header('content-disposition', 'attachment; filename=sales.csv')
        .send(
          Readable.from(
            this.paymentsServices.transaction.generateTransactionsMySalesCsv(ownerId, req.body),
          ),
        )
    },
  )
})
