export interface Address {
  street?: string | null
  number?: string | null
  complement?: string | null
  neighborhood?: string | null
  city?: string | null
  state?: string | null
  country?: string | null
  zipCode?: string | null
}

export interface Phone {
  countryCode: string
  areaCode: string
  number: string
}

export interface CreateCustomerPayload {
  firstName: string
  lastName: string
  email: string
  document: string
  phone: Phone | undefined
  address: Address
}

export type CreateCustomerResponse = string

export interface UpdateCustomerPayload {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: Phone | undefined
  address: Address
}

export type GetCardTokenizationAuthResponse = string

export interface CreateCardPayload {
  token: string
  customerId: string
}

export interface DeleteCardPayload {
  customerId: string
  cardId: string
}

export type CreateCardResponse = {
  id: string
  holderName: string
  cardBrand: string
  firstDigits: string
  lastDigits: string
  expirationMonth: string
  expirationYear: string
}

export interface ListCardsPayload {
  customerId: string
}

interface Card {
  id: string
  holderName: string
  cardBrand: string
  firstDigits: string
  lastDigits: string
  expirationMonth: number
  expirationYear: number
}

export interface ListCardsResponse {
  default: Card | null
  items: Array<Card>
}

export type GetMccListResponse = {
  resource: string
  limit: number
  offset: number
  page: number
  total: number
  query_count: number
  has_more: boolean
  items: Array<{
    code: string
    category: string
    description: string
  }>
}

export interface CreateSellerIndividualPayload {
  mcc: number
  firstName: string
  lastName: string
  email: string
  telephone: Phone
  document: string
  revenue: number
  birthdate: string
  statementDescriptor: string
  address: Address
}

export interface CreateSellerCompanyPayload {
  mcc: number
  statementDescriptor: string
  firstName: string
  lastName: string
  email: string
  telephone: Phone
  document: string
  revenue: number
  birthdate: string
  address: Address
  business: {
    name: string
    email: string
    telephone: Phone
    document: string
    openingDate: string
    address: Address
  }
}

export type CreateSellerPayload =
  | (CreateSellerIndividualPayload & { accountType: 'individual' })
  | (CreateSellerCompanyPayload & { accountType: 'company' })

export type CreateSellerResponse = string

export interface UpdateSellerIndividualPayload {
  sellerId: string
  mcc: number
  firstName: string
  lastName: string
  email: string
  telephone: Phone
  document: string
  revenue: number
  birthdate: string
  statementDescriptor: string
  address: Address
}

export interface UpdateSellerCompanyPayload {
  sellerId: string
  mcc: number
  statementDescriptor: string
  firstName: string
  lastName: string
  email: string
  telephone: Phone
  document: string
  revenue: number
  birthdate: string
  address: Address
  business: {
    name: string
    email: string
    telephone: Phone
    document: string
    openingDate: string
    address: Address
  }
}

export type UpdateSellerPayload =
  | (UpdateSellerIndividualPayload & { accountType: 'individual' })
  | (UpdateSellerCompanyPayload & { accountType: 'company' })

export type UpdateSellerResponse = string

export type DeleteSellerPayload = {
  sellerId: string
  document: string
}

export type DeleteSellerResponse = {
  id: string
  resource: string
  type: string
  deleted: boolean
}

export interface GetBalancePayload {
  sellerId: string
}

export type GetBalanceResponse = {
  availableBalance: number
  pendingBalance: number
}

export type MakeTransactionPayload = {
  customerId: string
  sellerId: string
  amount: number
  currency: 'BRL'
  splitRules: Array<{
    sellerId: string
    feeType: 'free' | 'proportional' | 'full'
    splitType: 'fixed' | 'percent'
    splitValue: number
  }>
} & (
  | {
      type: 'credit'
      installments: number
      cardId: string
    }
  | {
      type: 'pix' | 'boleto'
    }
)

export type MakeTransactionResponse = {
  id: string
  status: 'pending' | 'paid' | 'canceled' | 'refunded' | 'chargedBack' | 'dispute' | 'failed'
} & (
  | {
      type: 'credit'
    }
  | {
      type: 'boleto'
      boletoUrl: string
      barcode: string
      expirationDate: string
    }
  | {
      type: 'pix'
      qrcodeUrl: string
      code: string
      expirationDate: string
    }
)

export type CreateBankAccountPayload = {
  sellerId: string
  name: string
  bankCode: string
  agency: string
  accountNumber: string
  documentType: 'cpf' | 'cnpj'
  document: string
  type: 'savings' | 'checking'
}

export interface CreateBankAccountResponse {
  id: string
  bankName: string
}

export interface DeleteBankAccountPayload {
  id: string
  sellerId: string
}

export interface MakeTransferPayload {
  sellerId: string
  bankAccountId: string
  amount: number
}

export interface MakeTransferResponse {
  id: string
  status: 'pending' | 'completed' | 'canceled' | 'failed'
}

export interface RefundTransactionPayload {
  id: string
  amount: number
}

export interface RefundTransactionResponse {
  id: string
  voided: boolean
  status: 'canceled' | 'succeeded'
  paymentType: 'credit' | 'pix'
}

export interface CreateRecurrencePlanPayload {
  frequency: string
  interval: number
  duration: number
  tolerancePeriod: number
  gracePeriod: number
  amount: number
  setupAmount: number
  name: string
  description: string
}

export interface CreateRecurrencePlanResponse {
  id: string
  status: string
}

export interface CreateRecurrenceSubscriptionPayload {
  recurrenceId: string
  customerId: string
  cardId: string
  dueDate: Date
  expirationDate: Date
}

export interface CreateRecurrenceSubscriptionResponse {
  id: string
  status: string
}

export interface UpdateRecurrenceSubscriptionPayload {
  subscriptionId: string
  cardId: string
}

export interface DeleteRecurrenceSubscriptionPayload {
  subscriptionId: string
}

export interface CreatePosterioriSplitPayload {
  transactionId: string
  sellerId: string
  commissionPercentage: number
}

export interface CreatePosterioriSplitResponse {
  splitId: string
}

export interface GetInvoiceDetailsPayload {
  invoiceId: string
}

export interface GetInvoiceDetailsResponse {
  id: string
  status: string
  transactions: Array<string>
}

export interface GetTransactionDetailsPayload {
  transactionId: string
}

export interface GetTransactionDetailsResponse {
  id: string
  status: string
  amount: number
  customer: string | null
  createdAt: Date
}

export interface GatewayProvider {
  id: string
  name: string
  createCustomer(payload: CreateCustomerPayload): Promise<CreateCustomerResponse>
  updateCustomer(payload: UpdateCustomerPayload): Promise<void>
  getCardTokenizationAuth(): Promise<GetCardTokenizationAuthResponse>
  createCard(payload: CreateCardPayload): Promise<CreateCardResponse>
  listCards(payload: ListCardsPayload): Promise<ListCardsResponse>
  deleteCard(payload: DeleteCardPayload): Promise<void>
  getMccList(): Promise<GetMccListResponse>
  createSeller(payload: CreateSellerPayload): Promise<CreateSellerResponse>
  createSellerIndividual(payload: CreateSellerIndividualPayload): Promise<CreateSellerResponse>
  createSellerCompany(payload: CreateSellerCompanyPayload): Promise<CreateSellerResponse>
  updateSeller(payload: UpdateSellerPayload): Promise<UpdateSellerResponse>
  updateSellerIndividual(payload: UpdateSellerIndividualPayload): Promise<UpdateSellerResponse>
  updateSellerCompany(payload: UpdateSellerCompanyPayload): Promise<UpdateSellerResponse>
  deleteSeller(payload: DeleteSellerPayload): Promise<DeleteSellerResponse>
  getBalance(payload: GetBalancePayload): Promise<GetBalanceResponse>
  makeTransaction(payload: MakeTransactionPayload): Promise<MakeTransactionResponse>
  createBankAccount(payload: CreateBankAccountPayload): Promise<CreateBankAccountResponse>
  deleteBankAccount(payload: DeleteBankAccountPayload): Promise<void>
  makeTransfer(payload: MakeTransferPayload): Promise<MakeTransferResponse>
  refundTransaction(payload: RefundTransactionPayload): Promise<RefundTransactionResponse>
  createRecurrencePlan(payload: CreateRecurrencePlanPayload): Promise<CreateRecurrencePlanResponse>
  createRecurrenceSubscription(
    payload: CreateRecurrenceSubscriptionPayload,
  ): Promise<CreateRecurrenceSubscriptionResponse>
  updateRecurrenceSubscription(payload: UpdateRecurrenceSubscriptionPayload): Promise<void>
  deleteRecurrenceSubscription(payload: DeleteRecurrenceSubscriptionPayload): Promise<void>
  createPosterioriSplit(
    payload: CreatePosterioriSplitPayload,
  ): Promise<CreatePosterioriSplitResponse>
  getInvoiceDetails(payload: GetInvoiceDetailsPayload): Promise<GetInvoiceDetailsResponse>
  getTransactionDetails(
    payload: GetTransactionDetailsPayload,
  ): Promise<GetTransactionDetailsResponse>
}
