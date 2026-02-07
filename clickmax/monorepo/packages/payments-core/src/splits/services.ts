import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type currency from 'currency.js'
import type { MakeTransactionPayload } from '../gateways/providers/base.js'
import { type GatewayProviderParams, getGatewayProvider } from '../gateways/providers/factory.js'
import {
  DEFAULT_SPLIT_PERCENTAGE,
  type DefaultCurrency,
  defaultCurrency,
  defaultPercentage,
} from '../util/configs.js'
import { Env } from '../util/environment.js'

export class SplitService {
  constructor(private db: PaymentsKyselyDb) {}

  /**
   * Prioridade da divisão de transação:
   * 1. Clickmax fee (100% - DEFAULT_SPLIT_PERCENTAGE) (Não tem como fazer split para a clickmax, então temos de descontar do valor total)
   * 2. Afiliado (a porcentagem é calculada em cima do valor que sobrou)
   * 3. Coproduções (todas as porcentagens são calculadas em cima do valor que sobrou)
   * 4. Dono do produto (valor que sobrou)
   */

  private formatValue(type: 'currency' | 'percentage', currencyValue: ReturnType<typeof currency>) {
    return type === 'currency' ? currencyValue.intValue : currencyValue.value
  }

  private addUniqueOffers(
    offers: { offerId: string; newPrice: number | null; originalPrice: number }[],
    currencyType: DefaultCurrency,
  ) {
    const uniqueOffers: { offerId: string; amount: currency }[] = []
    for (const offer of offers) {
      if (uniqueOffers.some((o) => o.offerId === offer.offerId)) {
        continue
      }
      const amount = currencyType(offer.newPrice || offer.originalPrice)
        .multiply(DEFAULT_SPLIT_PERCENTAGE)
        .divide(100)
      uniqueOffers.push({ offerId: offer.offerId, amount })
    }
    return uniqueOffers
  }

  private calculateAffiliationSplits(
    currentSplitAmount: currency,
    affiliations: {
      sellerExternalId: string
      gatewaySellerId: string
      offers: {
        offerId: string
        commission: number
        newPrice: number | null
        originalPrice: number
      }[]
    },
    uniqueOffers: { offerId: string; amount: currency }[],
    splits: Array<
      MakeTransactionPayload['splitRules'][0] & { type: 'coproduction' | 'affiliation' | 'seller' }
    >,
    type: 'currency' | 'percentage',
    currencyType: DefaultCurrency,
  ) {
    let affiliationAmount = currencyType(0)

    if (type === 'percentage') {
      affiliationAmount = currentSplitAmount
        .multiply(affiliations.offers[0]?.commission || 0)
        .divide(100)
    } else {
      for (const offer of affiliations.offers) {
        const uniqueOffer = uniqueOffers.find((o) => o.offerId === offer.offerId)
        const commissionValue =
          uniqueOffer?.amount.multiply(offer.commission).divide(100) || currencyType(0)

        affiliationAmount = affiliationAmount.add(commissionValue)
        uniqueOffer!.amount = uniqueOffer!.amount.subtract(commissionValue)
      }
    }

    splits.push({
      sellerId: affiliations.sellerExternalId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: this.formatValue(type, affiliationAmount),
      type: 'affiliation',
    })

    return affiliationAmount
  }

  private calculateCoproductionSplits(
    currentSplitAmount: currency,
    coproductions: Array<{
      sellerExternalId: string
      gatewaySellerId: string
      offers: {
        offerId: string
        commission: number
        newPrice: number | null
        originalPrice: number
      }[]
    }>,
    uniqueOffers: { offerId: string; amount: currency }[],
    splits: Array<
      MakeTransactionPayload['splitRules'][0] & { type: 'coproduction' | 'affiliation' | 'seller' }
    >,
    type: 'currency' | 'percentage',
    currencyType: DefaultCurrency,
  ) {
    let coproductionAmount = currencyType(0)

    if (type === 'percentage') {
      for (const { sellerExternalId, offers: coproductionOffers } of coproductions) {
        let splitValue = currencyType(0)
        for (const offer of coproductionOffers) {
          const commissionValue = currentSplitAmount.multiply(offer.commission).divide(100)
          splitValue = splitValue.add(commissionValue)
          coproductionAmount = coproductionAmount.add(commissionValue)
        }

        splits.push({
          sellerId: sellerExternalId,
          feeType: 'free' as const,
          splitType: 'fixed' as const,
          splitValue: this.formatValue(type, splitValue),
          type: 'coproduction',
        })
      }
    } else {
      for (const { sellerExternalId, offers: coproductionOffers } of coproductions) {
        let splitValue = currencyType(0)

        for (const offer of coproductionOffers) {
          const uniqueOffer = uniqueOffers.find((o) => o.offerId === offer.offerId)
          const commissionValue =
            uniqueOffer?.amount.multiply(offer.commission).divide(100) || currencyType(0)

          splitValue = splitValue.add(commissionValue)
          coproductionAmount = coproductionAmount.add(commissionValue)
        }

        splits.push({
          sellerId: sellerExternalId,
          feeType: 'free',
          splitType: 'fixed',
          splitValue: this.formatValue(type, splitValue),
          type: 'coproduction',
        })
      }
    }

    return coproductionAmount
  }

  private getSellerByExternalId(
    sellerExternalId: string,
    sellerId: string,
    coproductions: Array<{
      sellerExternalId: string
      gatewaySellerId: string
      offers: {
        offerId: string
        commission: number
        newPrice: number | null
        originalPrice: number
      }[]
    }>,
    affiliations?: {
      sellerExternalId: string
      gatewaySellerId: string
      offers: {
        offerId: string
        commission: number
        newPrice: number | null
        originalPrice: number
      }[]
    },
  ) {
    const seller = coproductions.find((c) => c.sellerExternalId === sellerExternalId)

    if (seller) {
      return {
        sellerId: seller.gatewaySellerId,
        sellerExternalId: seller.sellerExternalId,
      }
    }

    if (affiliations?.sellerExternalId === sellerExternalId) {
      return {
        sellerId: affiliations.gatewaySellerId,
        sellerExternalId: affiliations.sellerExternalId,
      }
    }

    return {
      sellerId,
      sellerExternalId,
    }
  }

  generateTransactionSplitRules(
    offers: { offerId: string; newPrice: number | null; originalPrice: number }[],
    gatewaySellerExternalId: string,
    coproductions: Array<{
      sellerExternalId: string
      gatewaySellerId: string
      offers: {
        offerId: string
        commission: number
        newPrice: number | null
        originalPrice: number
      }[]
    }>,
    affiliations?: {
      sellerExternalId: string
      gatewaySellerId: string
      offers: {
        offerId: string
        commission: number
        newPrice: number | null
        originalPrice: number
      }[]
    },
    // Used when type is percentage
    amount?: number,
    type: 'currency' | 'percentage' = 'currency',
  ): Array<
    MakeTransactionPayload['splitRules'][0] & { type: 'coproduction' | 'affiliation' | 'seller' }
  > {
    if (type === 'percentage' && !amount) {
      throw new Error('Amount is required when type is percentage')
    }
    const currencyType = type === 'currency' ? defaultCurrency : defaultPercentage

    const splits: Array<
      MakeTransactionPayload['splitRules'][0] & { type: 'coproduction' | 'affiliation' | 'seller' }
    > = []

    let uniqueOffers: { offerId: string; amount: currency }[] = []
    let currentSplitAmount: currency | null = currencyType(amount || 0)
      .multiply(DEFAULT_SPLIT_PERCENTAGE)
      .divide(100)

    if (type === 'currency') {
      uniqueOffers = this.addUniqueOffers(offers, currencyType)
      currentSplitAmount = uniqueOffers.reduce((acc, curr) => acc.add(curr.amount), currencyType(0))
    }

    // Process affiliation splits
    if (affiliations) {
      const affiliationAmount = this.calculateAffiliationSplits(
        currentSplitAmount,
        affiliations,
        uniqueOffers,
        splits,
        type,
        currencyType,
      )
      currentSplitAmount = currentSplitAmount.subtract(affiliationAmount)
    }

    // Process coproduction splits
    if (coproductions.length) {
      const coproductionAmount = this.calculateCoproductionSplits(
        currentSplitAmount,
        coproductions,
        uniqueOffers,
        splits,
        type,
        currencyType,
      )
      currentSplitAmount = currentSplitAmount.subtract(coproductionAmount)
    }

    // Add seller split
    if (Env.CLICKMAX_IOPAY_SELLER_ID !== gatewaySellerExternalId) {
      splits.unshift({
        sellerId: gatewaySellerExternalId,
        feeType: 'free',
        splitType: 'fixed',
        splitValue: this.formatValue(type, currentSplitAmount),
        type: 'seller',
      })
    }

    return splits
  }

  async createTransactionPosterioriSplits(
    gateway: GatewayProviderParams,
    invoiceId: string,
    gatewaySellerExternalId: string,
    gatewaySellerId: string,
    transactionId: string,
    coproductions: Array<{
      sellerExternalId: string
      gatewaySellerId: string
      offers: {
        offerId: string
        commission: number
        newPrice: number | null
        originalPrice: number
      }[]
    }>,
    affiliations?: {
      sellerExternalId: string
      gatewaySellerId: string
      offers: {
        offerId: string
        commission: number
        newPrice: number | null
        originalPrice: number
      }[]
    },
  ) {
    const splits: Array<{
      externalId: string
      gatewaySellerId: string
      commission: number
    }> = []

    const splitRules = this.generateTransactionSplitRules(
      [],
      gatewaySellerExternalId,
      coproductions,
      affiliations,
      100,
      'percentage',
    )

    if (!splitRules.length) {
      return splitRules
    }

    const provider = await getGatewayProvider(gateway)

    const invoice = await provider.getInvoiceDetails({ invoiceId })

    for (const split of splitRules) {
      const seller = this.getSellerByExternalId(
        split.sellerId,
        gatewaySellerId,
        coproductions,
        affiliations,
      )

      const { splitId } = await provider.createPosterioriSplit({
        transactionId: invoice.transactions[invoice.transactions.length - 1]!,
        sellerId: seller.sellerExternalId,
        commissionPercentage: split.splitValue,
      })

      splits.push({
        externalId: splitId,
        gatewaySellerId: seller.sellerId,
        commission: split.splitValue,
      })
    }

    await this.db
      .insertInto('TransactionPosterioriSplits')
      .values(
        splits.map((split) => ({
          transactionId,
          gatewaySellerId: split.gatewaySellerId,
          percentage: split.commission,
        })),
      )
      .execute()

    return splits
  }
}
