import { type Static, type TSchema, Type } from '@sinclair/typebox'
import { Ajv } from 'ajv'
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
} from './base.js'

const ajv = new Ajv()

export class Ticto implements GatewayProvider {
  private constructor(
    public id: string,
    public name: string,
    public baseUrl: string,
  ) {}

  private api!: <T extends TSchema>(
    url: string,
    responseSchema: T,
    opts?: RequestInit,
  ) => Promise<Static<T>>

  static async createConnection(id: string, name: string, baseUrl: string, account: string) {
    const formattedBaseUrl = baseUrl.replace(/\/$/, '')
    const instance = new Ticto(id, name, formattedBaseUrl)

    instance.api = async <T extends TSchema>(url: string, schema: T, opts?: RequestInit) => {
      const formattedUrl = `${formattedBaseUrl}/v1/${url.replace(/^\//, '')}`

      const headers = {
        Authorization: `Bearer ${account}`,
        ...opts?.headers,
      }

      if (opts?.method !== 'DELETE') {
        ;(headers as Record<string, string>)['Content-Type'] = 'application/json'
      }

      const response = await fetch(formattedUrl, {
        ...opts,
        headers,
      })

      if (!response.ok) {
        const json = await response.json()

        throw new Error(JSON.stringify(json))
      }

      // FIXME: mover para fora
      const validate = ajv.compile<T>(schema)

      const json = await response.json()

      if (!validate(json)) {
        throw new Error(validate.errors?.map((error) => error.message).join('\n'))
      }

      return json
    }

    return instance
  }

  async createCustomer(payload: CreateCustomerPayload): Promise<CreateCustomerResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async updateCustomer(payload: UpdateCustomerPayload): Promise<void> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async getCardTokenizationAuth(): Promise<GetCardTokenizationAuthResponse> {
    throw new Error('Method not implemented.')
  }

  async createCard(payload: CreateCardPayload): Promise<CreateCardResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async listCards(payload: ListCardsPayload): Promise<ListCardsResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async deleteCard(payload: DeleteCardPayload): Promise<void> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async getMccList(): Promise<GetMccListResponse> {
    throw new Error('Method not implemented.')
  }

  async createSeller(payload: CreateSellerPayload): Promise<CreateSellerResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async createSellerIndividual(
    payload: CreateSellerIndividualPayload,
  ): Promise<CreateSellerResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async createSellerCompany(payload: CreateSellerCompanyPayload): Promise<CreateSellerResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async updateSeller(payload: UpdateSellerPayload): Promise<UpdateSellerResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async updateSellerIndividual(
    payload: UpdateSellerIndividualPayload,
  ): Promise<UpdateSellerResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async updateSellerCompany(payload: UpdateSellerCompanyPayload): Promise<UpdateSellerResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async deleteSeller(payload: DeleteSellerPayload): Promise<DeleteSellerResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async getBalance(payload: GetBalancePayload): Promise<GetBalanceResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async makeTransaction(payload: MakeTransactionPayload): Promise<MakeTransactionResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async createBankAccount(payload: CreateBankAccountPayload): Promise<CreateBankAccountResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async deleteBankAccount(payload: DeleteBankAccountPayload): Promise<void> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async makeTransfer(payload: MakeTransferPayload): Promise<MakeTransferResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async refundTransaction(payload: RefundTransactionPayload): Promise<RefundTransactionResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async createRecurrencePlan(
    payload: CreateRecurrencePlanPayload,
  ): Promise<CreateRecurrencePlanResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async createRecurrenceSubscription(
    payload: CreateRecurrenceSubscriptionPayload,
  ): Promise<CreateRecurrenceSubscriptionResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async updateRecurrenceSubscription(payload: UpdateRecurrenceSubscriptionPayload): Promise<void> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async createPosterioriSplit(
    payload: CreatePosterioriSplitPayload,
  ): Promise<CreatePosterioriSplitResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async getInvoiceDetails(payload: GetInvoiceDetailsPayload): Promise<GetInvoiceDetailsResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async getTransactionDetails(
    payload: GetTransactionDetailsPayload,
  ): Promise<GetTransactionDetailsResponse> {
    throw new Error(`Method not implemented: ${payload}`)
  }

  async deleteRecurrenceSubscription(payload: DeleteRecurrenceSubscriptionPayload): Promise<void> {
    const ResponseSchema = Type.Object({
      subscription_id: Type.String(),
      canceled_at: Type.String(),
      canceled_by: Type.String(),
    })

    await this.api(`subscription/${payload.subscriptionId}`, ResponseSchema, {
      method: 'DELETE',
      body: JSON.stringify({
        send_notifications: true,
        run_integrations: true,
      }),
    })
  }
}
