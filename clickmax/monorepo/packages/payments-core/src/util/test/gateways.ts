import { randomUUID } from 'node:crypto'
import type {
  CreateBankAccountPayload,
  CreateBankAccountResponse,
  CreateCardPayload,
  CreateCardResponse,
  CreateCustomerPayload,
  CreateCustomerResponse,
  CreatePosterioriSplitPayload,
  CreatePosterioriSplitResponse,
  CreateRecurrencePlanPayload,
  CreateRecurrencePlanResponse,
  CreateRecurrenceSubscriptionPayload,
  CreateRecurrenceSubscriptionResponse,
  CreateSellerCompanyPayload,
  CreateSellerIndividualPayload,
  CreateSellerPayload,
  CreateSellerResponse,
  DeleteBankAccountPayload,
  DeleteCardPayload,
  DeleteRecurrenceSubscriptionPayload,
  DeleteSellerPayload,
  DeleteSellerResponse,
  GatewayProvider,
  GetBalancePayload,
  GetBalanceResponse,
  GetCardTokenizationAuthResponse,
  GetInvoiceDetailsPayload,
  GetInvoiceDetailsResponse,
  GetMccListResponse,
  GetTransactionDetailsPayload,
  GetTransactionDetailsResponse,
  ListCardsPayload,
  ListCardsResponse,
  MakeTransactionPayload,
  MakeTransactionResponse,
  MakeTransferPayload,
  MakeTransferResponse,
  RefundTransactionPayload,
  RefundTransactionResponse,
  UpdateCustomerPayload,
  UpdateRecurrenceSubscriptionPayload,
  UpdateSellerCompanyPayload,
  UpdateSellerIndividualPayload,
  UpdateSellerPayload,
  UpdateSellerResponse,
} from '../../gateways/providers/base.js'

export const seedIoPayGatewayId = 'ace152ab-a87f-4829-b100-f0aa2ce59b7d'
export const seedIoPayGatewayName = 'iopay'
export const seedIoPayGatewayApiUrl = 'https://sandbox.api.iopay.com.br/api'

export const seedTictoGatewayId = 'ec2e8b5f-3449-4b42-aafb-261d577e4cfe'
// export const seedTictoGatewayName = 'ticto'
// export const seedTictoGatewayApiUrl = 'https://sandbox.payments.ticto.dev/api'

type MockCalls = Array<{
  [key: string]: any
}>

export class GatewayProviderMock implements GatewayProvider {
  id = seedIoPayGatewayId
  name = seedIoPayGatewayName

  private mockCalls: MockCalls

  constructor(private mocks?: Record<string, (payload?: any) => any>) {
    this.mockCalls = []
  }

  get calls(): MockCalls {
    return this.mockCalls
  }

  async createCustomer(payload: CreateCustomerPayload): Promise<CreateCustomerResponse> {
    this.mockCalls.push({ createCustomer: payload })
    return this.mocks?.createCustomer?.(payload) || randomUUID()
  }

  async updateCustomer(payload: UpdateCustomerPayload): Promise<void> {
    this.mockCalls.push({ updateCustomer: payload })
    this.mocks?.updateCustomer?.(payload)
  }

  async getCardTokenizationAuth(): Promise<GetCardTokenizationAuthResponse> {
    this.mockCalls.push({ getCardTokenizationAuth: null })
    return this.mocks?.getCardTokenizationAuth?.() || randomUUID()
  }

  async createCard(payload: CreateCardPayload): Promise<CreateCardResponse> {
    this.mockCalls.push({ createCard: payload })
    return (
      this.mocks?.createCard?.(payload) || {
        id: randomUUID(),
        holderName: 'Tester Clickmax',
        cardBrand: 'MasterCard',
        firstDigits: '5138',
        lastDigits: '5449',
        expirationMonth: '10',
        expirationYear: '26',
      }
    )
  }

  listCards(payload: ListCardsPayload): Promise<ListCardsResponse> {
    this.mockCalls.push({ listCards: payload })
    return (
      this.mocks?.listCards?.(payload) || {
        default: {
          id: randomUUID(),
          holderName: 'Tester Clickmax',
          cardBrand: 'MasterCard',
          firstDigits: '5138',
          lastDigits: '5449',
          expirationMonth: '10',
          expirationYear: '26',
        },
        items: [
          {
            id: randomUUID(),
            holderName: 'Tester Clickmax',
            cardBrand: 'MasterCard',
            firstDigits: '5138',
            lastDigits: '5449',
            expirationMonth: '10',
            expirationYear: '26',
          },
        ],
      }
    )
  }

  async deleteCard(payload: DeleteCardPayload): Promise<void> {
    this.mockCalls.push({ deleteCard: payload })
    this.mocks?.deleteCard?.(payload)
  }

  async getMccList(): Promise<GetMccListResponse> {
    this.mockCalls.push({ getMccList: null })
    return (
      this.mocks?.getMccList?.() || {
        resource: randomUUID(),
        limit: 1,
        offset: 1,
        page: 1,
        total: 1,
        query_count: 1,
        has_more: false,
        items: [
          {
            code: randomUUID(),
            category: randomUUID(),
            description: randomUUID(),
          },
          {
            code: randomUUID(),
            category: randomUUID(),
            description: randomUUID(),
          },
        ],
      }
    )
  }

  async createSeller(payload: CreateSellerPayload): Promise<CreateSellerResponse> {
    this.mockCalls.push({ createSeller: payload })
    if (payload.accountType === 'company') {
      return await this.createSellerCompany(payload)
    }

    return await this.createSellerIndividual(payload)
  }

  async createSellerIndividual(
    payload: CreateSellerIndividualPayload,
  ): Promise<CreateSellerResponse> {
    this.mockCalls.push({ createSellerIndividual: payload })
    return this.mocks?.createSellerIndividual?.(payload) || randomUUID()
  }

  async createSellerCompany(payload: CreateSellerCompanyPayload): Promise<CreateSellerResponse> {
    this.mockCalls.push({ createSellerCompany: payload })
    return this.mocks?.createSellerCompany?.(payload) || randomUUID()
  }

  async updateSeller(payload: UpdateSellerPayload): Promise<UpdateSellerResponse> {
    this.mockCalls.push({ updateSeller: payload })
    if (payload.accountType === 'company') {
      return await this.updateSellerCompany(payload)
    }

    return await this.updateSellerIndividual(payload)
  }

  async updateSellerIndividual(
    payload: UpdateSellerIndividualPayload,
  ): Promise<UpdateSellerResponse> {
    this.mockCalls.push({ updateSellerIndividual: payload })
    return this.mocks?.updateSellerIndividual?.(payload) || randomUUID()
  }

  async updateSellerCompany(payload: UpdateSellerCompanyPayload): Promise<UpdateSellerResponse> {
    this.mockCalls.push({ updateSellerCompany: payload })
    return this.mocks?.updateSellerCompany?.(payload) || randomUUID()
  }

  async deleteSeller(payload: DeleteSellerPayload): Promise<DeleteSellerResponse> {
    this.mockCalls.push({ deleteSeller: payload })
    return this.mocks?.deleteSeller?.(payload)
  }

  async getBalance(payload: GetBalancePayload): Promise<GetBalanceResponse> {
    this.mockCalls.push({ getBalance: payload })
    return (
      this.mocks?.getBalance?.(payload) || {
        availableBalance: 0,
        pendingBalance: 10000,
      }
    )
  }

  async makeTransaction(payload: MakeTransactionPayload): Promise<MakeTransactionResponse> {
    this.mockCalls.push({ makeTransaction: payload })
    return (
      this.mocks?.makeTransaction?.(payload) || {
        id: randomUUID(),
        status: 'paid',
        type: 'credit',
      }
    )
  }

  async createBankAccount(payload: CreateBankAccountPayload): Promise<CreateBankAccountResponse> {
    this.mockCalls.push({ createBankAccount: payload })
    return (
      this.mocks?.createBankAccount?.(payload) || {
        id: randomUUID(),
        bankName: randomUUID(),
      }
    )
  }

  async deleteBankAccount(payload: DeleteBankAccountPayload): Promise<void> {
    this.mockCalls.push({ deleteBankAccount: payload })
    this.mocks?.deleteBankAccount?.(payload)
  }

  async makeTransfer(payload: MakeTransferPayload): Promise<MakeTransferResponse> {
    this.mockCalls.push({ makeTransfer: payload })
    return (
      this.mocks?.makeTransfer?.(payload) || {
        id: randomUUID(),
        status: 'completed',
      }
    )
  }

  async refundTransaction(payload: RefundTransactionPayload): Promise<RefundTransactionResponse> {
    this.mockCalls.push({ refundTransaction: payload })
    this.mocks?.refundTransaction?.(payload)
    return (
      this.mocks?.refundTransaction?.(payload) || {
        id: randomUUID(),
        voided: true,
        status: 'canceled',
      }
    )
  }

  async createRecurrencePlan(
    payload: CreateRecurrencePlanPayload,
  ): Promise<CreateRecurrencePlanResponse> {
    this.mockCalls.push({ createRecurrencePlan: payload })
    return (
      this.mocks?.createRecurrencePlan?.(payload) || {
        id: randomUUID(),
        status: 'active',
      }
    )
  }

  async createRecurrenceSubscription(
    payload: CreateRecurrenceSubscriptionPayload,
  ): Promise<CreateRecurrenceSubscriptionResponse> {
    this.mockCalls.push({ createRecurrenceSubscription: payload })
    return (
      this.mocks?.createRecurrenceSubscription?.(payload) || {
        id: randomUUID(),
        status: 'completed',
      }
    )
  }

  async updateRecurrenceSubscription(payload: UpdateRecurrenceSubscriptionPayload): Promise<void> {
    this.mockCalls.push({ updateRecurrenceSubscription: payload })
    this.mocks?.updateRecurrenceSubscription?.(payload)
  }

  async deleteRecurrenceSubscription(payload: DeleteRecurrenceSubscriptionPayload): Promise<void> {
    this.mockCalls.push({ deleteRecurrenceSubscription: payload })
    this.mocks?.deleteRecurrenceSubscription?.(payload)
  }

  async createPosterioriSplit(
    payload: CreatePosterioriSplitPayload,
  ): Promise<CreatePosterioriSplitResponse> {
    this.mockCalls.push({ createPosterioriSplit: payload })
    return this.mocks?.createPosterioriSplit?.(payload) || { splitId: randomUUID() }
  }

  async getInvoiceDetails(payload: GetInvoiceDetailsPayload): Promise<GetInvoiceDetailsResponse> {
    this.mockCalls.push({ getInvoiceDetails: payload })

    return (
      this.mocks?.getInvoiceDetails?.(payload) || {
        id: payload.invoiceId,
        status: 'paid',
        transactions: [randomUUID(), randomUUID()],
      }
    )
  }

  async getTransactionDetails(
    payload: GetTransactionDetailsPayload,
  ): Promise<GetTransactionDetailsResponse> {
    this.mockCalls.push({ getTransactionDetails: payload })

    return (
      (await this.mocks?.getTransactionDetails?.(payload)) || {
        id: payload.transactionId,
        status: 'paid',
        amount: 0,
        createdAt: new Date(),
      }
    )
  }
}
