import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'

interface Report {
  transactionId: string
  typePayment: string
  subscriptionId: string
  subscriptionStatus: string
  subscriptionCreatedAt: Date
  frequency: string
  subscriptionUpdatedAt: Date
  offerId: string
  gracePeriod: number
  tolerancePeriod: number
  duration: number
  buyerId: string
  buyerName: string
  buyerEmail: string
  buyerDocument: string
  buyerTelephone: {
    number: string
    countryCode: string
    areaCode: string
  }
  buyerAddress: BuyerAddress
  value: number
  lastTransaction: Date
}

interface BuyerAddress {
  number: string
  street: string
  complement: string | null
  neighborhood: string
  city: string
  state: string
  country: string
  zipCode: string
}
interface GroupedReports {
  totalAmountPaid: number
  reports: Report[]
}

interface Offer {
  id: string
  name: string
  productId: string
  currency: string
  isRecurrent: boolean
}
interface Product {
  id: string
  name: string
}

interface FormattedReport {
  customerCode: string
  customerName: string
  offerCode: string
  offerName: string
  product: string
  planName: string
  orderDate: Date
  subscriptionStatus: string
  planPeriod: string
  planAmount: number
  amountPaid: number
  paidRecurringCount: number
  paidRecurringAmount: number
  nextChargeDate: string
  lastTransactionCode: string
  lastTransactionDate: string
  cancellationRequestDate: Date
  cancellationEffectiveDate: Date
  freePeriod: boolean
  freePeriodDuration: number
  freePeriodExpiration: string
  paymentMethod: string
}

interface TransactionReport {
  transactionId: string
  statusTransaction: string
  transactionsCreatedAt: Date
  transactionsUpdatedAt?: Date
  paymentConfirmation: string
  productId: string
  saleMade: string
  offerId: string
  typePayment: string
  amount: number
  affiliateSplitsId: string
  affiliateSplitsAmount: number
  affiliateSplitsCommission: number
  affiliateSplitsCreatedAt: Date
  coproductionSplitsId: string
  coproductionSplitsAmount: number
  coproductionSplitsCommission: number
  coproductionSplitsStatus: string
  coproductionSplitsCreatedAt: Date
  recurrencesDuration: number
  paidRecurringCount: number
  buyerName: string
  buyerEmail: string
  buyerAddress: {
    street: string
    city: string
    state: string
    zipCode: string
  }
}

export class ReportService {
  constructor(
    private db: PaymentsKyselyDb,
    private productsDb: ProductsKyselyDb,
  ) {}

  async getReportsSubscription(
    offerIds: string[] = [],
    startDate?: string,
    endDate?: string,
  ): Promise<FormattedReport[]> {
    let formattedStartDate: Date
    let formattedEndDate: Date
    if (startDate && endDate) {
      formattedStartDate = new Date(startDate)
      formattedEndDate = new Date(endDate)
    }
    const query = this.db
      .selectFrom('Recurrences')
      .innerJoin('Sellers', 'Sellers.id', 'Recurrences.sellerId')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
      .innerJoin('Subscriptions', 'Subscriptions.gatewayRecurrenceId', 'GatewayRecurrences.id')
      .innerJoin('GatewayBuyers', 'Subscriptions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .innerJoin('Transactions', 'Transactions.subscriptionId', 'Subscriptions.id')
      .where('Sellers.deletedAt', 'is', null)
      .$if(offerIds.length > 0, (query) => query.where('Recurrences.offerId', 'in', offerIds))
      .$if(!offerIds.length, (query) => query.where('Recurrences.offerId', 'is not', null))
      .$if(startDate !== undefined, (query) =>
        query.where('Subscriptions.createdAt', '>=', formattedStartDate),
      )
      .$if(endDate !== undefined, (query) =>
        query.where('Subscriptions.createdAt', '<=', formattedEndDate),
      )
      .select(({ eb }) => [
        'Transactions.id as transactionId',
        'Transactions.type as typePayment',
        'Subscriptions.id as subscriptionId',
        'Subscriptions.status as subscriptionStatus',
        'Subscriptions.createdAt as subscriptionCreatedAt',
        'Subscriptions.updatedAt as subscriptionUpdatedAt',
        'Recurrences.offerId as offerId',
        'Recurrences.gracePeriod as gracePeriod',
        'Recurrences.tolerancePeriod as tolerancePeriod',
        'Recurrences.duration as duration',
        'Recurrences.frequency as frequency',
        'Buyers.id as buyerId',
        'Buyers.name as buyerName',
        'Buyers.email as buyerEmail',
        'Buyers.document as buyerDocument',
        'Buyers.telephone as buyerTelephone',
        'Buyers.address as buyerAddress',
        'Recurrences.amount as value',
        eb
          .selectFrom('Transactions')
          .select('Transactions.createdAt')
          .whereRef('Transactions.subscriptionId', '=', 'Subscriptions.id')
          .orderBy('Transactions.createdAt', 'desc')
          .limit(1)
          .as('lastTransaction'),
      ])

    const [reports, offers] = await Promise.all([
      query.execute() as Promise<Report[]>,
      this.getOffers(offerIds),
    ])

    const offerMap = this.mapOffers(offers)
    const reportsByOfferId = this.groupReportsByOfferId(reports)

    return this.formatResult(reportsByOfferId, offerMap)
  }

  private async getOffers(offerIds: string[]): Promise<Offer[]> {
    if (offerIds.length === 0) {
      return this.productsDb
        .selectFrom('Offers')
        .select(['name', 'id', 'productId', 'currency', 'isRecurrent'])
        .execute() as Promise<Offer[]>
    }

    return this.productsDb
      .selectFrom('Offers')
      .where('id', 'in', offerIds)
      .select(['name', 'id', 'productId', 'currency', 'isRecurrent'])
      .execute() as Promise<Offer[]>
  }

  private async getProducts(productIds: string[]): Promise<Product[]> {
    if (productIds.length === 0) {
      return this.productsDb.selectFrom('Products').select(['name', 'id']).execute() as Promise<
        Product[]
      >
    }

    return this.productsDb
      .selectFrom('Products')
      .where('id', 'in', productIds)
      .select(['name', 'id'])
      .execute() as Promise<Product[]>
  }

  private mapOffers(offers: Offer[]): Record<string, string> {
    return offers.reduce(
      (acc, curr) => {
        acc[curr.id] = curr.name
        return acc
      },
      {} as Record<string, string>,
    )
  }

  private groupReportsByOfferId(reports: Report[]): Record<string, GroupedReports> {
    return reports.reduce(
      (acc, report) => {
        const key = report.offerId
        if (!acc[key]) {
          acc[key] = { totalAmountPaid: 0, reports: [] }
        }
        acc[key].totalAmountPaid += report.value
        acc[key].reports.push(report)
        return acc
      },
      {} as Record<string, GroupedReports>,
    )
  }

  private formatResult(
    reportsByOfferId: Record<string, GroupedReports>,
    offerMap: Record<string, string>,
  ): FormattedReport[] {
    return Object.keys(reportsByOfferId).flatMap((offerId) => {
      const groupedReport = reportsByOfferId[offerId]

      if (!groupedReport) {
        return []
      }

      const { totalAmountPaid = 0, reports = [] } = groupedReport

      let nextDate: Date
      let nextChargeDate: Date
      return reports.map((report) => {
        nextDate = report.subscriptionCreatedAt
        nextChargeDate = report?.lastTransaction
        nextDate.setDate(nextDate.getDate() + report.gracePeriod)
        if (report.frequency === 'monthly') {
          nextChargeDate.setMonth(nextChargeDate.getMonth() + 1)
        }
        return {
          customerCode: report.buyerId,
          customerName: report.buyerName,
          offerCode: report.offerId,
          offerName: offerMap[report.offerId] || 'N/A',
          product: offerMap[report.offerId] || 'N/A',
          planName: 'report',
          orderDate: report.subscriptionCreatedAt,
          subscriptionStatus: report.subscriptionStatus,
          planPeriod: report.frequency === '12' ? 'Plano Mensal' : '',
          planAmount: report.value,
          amountPaid: totalAmountPaid,
          paidRecurringCount: reports.length,
          paidRecurringAmount: report.value,
          nextChargeDate: nextChargeDate.toString() ?? nextChargeDate,
          lastTransactionCode: report.transactionId,
          lastTransactionDate: report.lastTransaction
            ? new Date(report.lastTransaction).toString()
            : 'N/A',
          cancellationRequestDate: report.subscriptionUpdatedAt,
          cancellationEffectiveDate: report.subscriptionUpdatedAt,
          freePeriod: !!report.gracePeriod,
          freePeriodDuration: report.gracePeriod,
          freePeriodExpiration: `${nextDate.getFullYear()}-${String(
            nextDate.getMonth() + 1,
          ).padStart(2, '0')}-${String(nextDate.getDate()).padStart(2, '0')}`,
          paymentMethod: report.typePayment,
        }
      })
    })
  }

  async getReportsTransactions(
    offerIds: string[] = [],
    startDate?: string,
    endDate?: string,
  ): Promise<TransactionReport[]> {
    let formattedStartDate: Date
    let formattedEndDate: Date
    if (startDate && endDate) {
      formattedStartDate = new Date(startDate)
      formattedEndDate = new Date(endDate)
    }
    const query = this.db
      .selectFrom('Transactions')
      .leftJoin('AffiliateSplits', 'AffiliateSplits.transactionId', 'Transactions.id')
      .leftJoin('CoproductionSplits', 'CoproductionSplits.transactionId', 'Transactions.id')
      .leftJoin('CoproductionSplits', 'CoproductionSplits.transactionId', 'Transactions.id')
      .leftJoin('Recurrences', 'Recurrences.offerId', 'Transactions.offerId')
      .leftJoin('GatewayBuyers', 'GatewayBuyers.id', 'Transactions.gatewayBuyerId')
      .leftJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .$if(offerIds.length > 0, (query) => query.where('Transactions.offerId', 'in', offerIds))
      .$if(!offerIds.length, (query) => query.where('Transactions.offerId', 'is not', null))
      .$if(startDate !== undefined, (query) =>
        query.where('Transactions.createdAt', '>=', formattedStartDate),
      )
      .$if(endDate !== undefined, (query) =>
        query.where('Transactions.createdAt', '<=', formattedEndDate),
      )
      .select([
        'Transactions.id as transactionId',
        'Transactions.type as typePayment',
        'Transactions.amount as amount',
        'Transactions.status as statusTransaction',
        'Transactions.createdAt as transactionsCreatedAt',
        'Transactions.updatedAt as transactionsUpdatedAt',
        'Transactions.offerId as offerId',
        'AffiliateSplits.id as affiliateSplitsId',
        'AffiliateSplits.amount as affiliateSplitsAmount',
        'AffiliateSplits.commission as affiliateSplitsCommission',
        'AffiliateSplits.createdAt as affiliateSplitsCreatedAt',
        'CoproductionSplits.id as coproductionSplitsId',
        'CoproductionSplits.amount as coproductionSplitsAmount',
        'CoproductionSplits.commission as coproductionSplitsCommission',
        'CoproductionSplits.status as coproductionSplitsStatus',
        'CoproductionSplits.createdAt as coproductionSplitsCreatedAt',
        'Recurrences.frequency as recurrencesFrequency',
        'Recurrences.duration as recurrencesDuration',
        'Buyers.address as buyerAddress',
        'Buyers.name as buyerName',
        'Buyers.email as buyerEmail',
      ])

    const [reports, offers] = await Promise.all([query.execute(), this.getOffers(offerIds)])
    const arrIdsProducts = offers.map((item) => item.productId)
    const products = await this.getProducts(arrIdsProducts)

    const aggregatedReports = reports.reduce(
      (acc, report) => {
        const key = `${report.transactionId}-${report.coproductionSplitsId}-${report.offerId}`
        let saleMade = null

        if (report.affiliateSplitsId) {
          saleMade = 'Afiliado'
        } else if (report.coproductionSplitsId) {
          saleMade = 'Cooprodutor'
        } else {
          saleMade = 'Produtor'
        }
        if (!acc[key]) {
          acc[key] = {
            transactionId: report.transactionId,
            statusTransaction: report.statusTransaction,
            affiliateSplitsCreatedAt: report.affiliateSplitsCreatedAt,
            paymentConfirmation: report.transactionsUpdatedAt,
            productId: offers.find(({ id }) => id === report.offerId)?.productId,
            productName: products.find(
              ({ id }) => id === offers.find(({ id }) => id === report.offerId)?.productId,
            )?.name,
            offerId: report.offerId,
            offerName: offers.find(({ id }) => id === report.offerId)?.name,
            rateConversation: 'N/A',
            currency: offers.find(({ id }) => id === report.offerId)?.currency,
            saleMade,
            comissionProductor: 0,
            affiliateSplitsCommission: 0,
            coproductionSplitsAmount: 0,
            rateTransaction: 0,
            comissionPlatform: 0,
            currencyRate: offers.find(({ id }) => id === report.offerId)?.currency,
            withdrawalDate: 'N/A',
            otherRate: 'N/A',
            nameAffiliate: 'N/A',
            codeSrc: 'N/A',
            codeSck: 'N/A',
            typePayment: report.typePayment,
            typeCharge: offers.find(({ id }) => id === report.offerId)?.isRecurrent
              ? 'Assinatura'
              : 'Mensal',
            numberPlanInstallments: report.recurrencesDuration,
            paidRecurringCount: 0,
            coproductionSplitsStatus: report.coproductionSplitsStatus,
            transactionsCreatedAt: report.transactionsCreatedAt,
            coproductionSplitsCreatedAt: report.coproductionSplitsCreatedAt,
            affiliateSplitsId: report.affiliateSplitsId,
            affiliateSplitsAmount: 0,
            coproductionSplitsId: report.coproductionSplitsId,
            coproductionSplitsCommission: 0,
            buyerName: report.buyerName,
            buyerEmail: report.buyerEmail,
            buyerAddress: report.buyerAddress,
          }
        }

        acc[key].affiliateSplitsAmount += report.affiliateSplitsAmount || 0
        acc[key].affiliateSplitsCommission += report.affiliateSplitsCommission || 0
        acc[key].coproductionSplitsAmount += report.coproductionSplitsAmount || 0
        acc[key].coproductionSplitsCommission += report.coproductionSplitsCommission || 0
        if (acc[key].statusTransaction === 'paid') acc[key].paidRecurringCount += 1 || 0

        return acc
      },
      {} as Record<string, any>,
    )
    const formattedReports: TransactionReport[] = Object.values(aggregatedReports).map(
      (report) => ({
        transactionId: report.transactionId,
        statusTransaction: report.statusTransaction,
        transactionsCreatedAt: report.transactionsCreatedAt,
        transactionsUpdatedAt: report.transactionsUpdatedAt,
        paymentConfirmation: report.paymentConfirmation,
        productId: report.productId,
        saleMade: report.saleMade,
        offerId: report.offerId,
        typePayment: report.typePayment,
        amount: report.affiliateSplitsAmount + report.coproductionSplitsAmount,
        affiliateSplitsId: report.affiliateSplitsId,
        affiliateSplitsAmount: report.affiliateSplitsAmount,
        affiliateSplitsCommission: report.affiliateSplitsCommission,
        affiliateSplitsCreatedAt: report.affiliateSplitsCreatedAt,
        coproductionSplitsId: report.coproductionSplitsId,
        coproductionSplitsAmount: report.coproductionSplitsAmount,
        coproductionSplitsCommission: report.coproductionSplitsCommission,
        coproductionSplitsStatus: report.coproductionSplitsStatus,
        coproductionSplitsCreatedAt: report.coproductionSplitsCreatedAt,
        recurrencesDuration: report.recurrencesDuration,
        paidRecurringCount: report.paidRecurringCount,
        buyerName: report.buyerName,
        buyerEmail: report.buyerEmail,
        buyerAddress: report.buyerAddress,
      }),
    )

    return formattedReports
  }
}
