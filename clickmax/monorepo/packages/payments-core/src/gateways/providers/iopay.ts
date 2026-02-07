import { type Static, type TSchema, Type } from '@sinclair/typebox'
import { Ajv } from 'ajv'
import { Env } from '../../util/environment.js'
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

export class IoPay implements GatewayProvider {
  private constructor(
    public id: string,
    public name: string,
    private baseUrl: string,
  ) {}

  private api!: <T extends TSchema>(
    url: string,
    responseSchema: T,
    opts?: RequestInit,
  ) => Promise<Static<T>>

  private async auth(url: string) {
    const response = await fetch(`${this.baseUrl}/${url.replace(/^\//, '')}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: Env.CLICKMAX_IOPAY_EMAIL,
        secret: Env.CLICKMAX_IOPAY_SECRET,
        io_seller_id: Env.CLICKMAX_IOPAY_SELLER_ID,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to authenticate with iopay')
    }

    const body = (await response.json()) as { access_token: string }

    return body.access_token
  }

  static async createConnection(id: string, name: string, baseUrl: string) {
    const formattedBaseUrl = baseUrl.replace(/\/$/, '')
    const instance = new IoPay(id, name, formattedBaseUrl)

    const token = await instance.auth('auth/login')

    instance.api = async <T extends TSchema>(url: string, schema: T, opts?: RequestInit) => {
      const formattedUrl = `${formattedBaseUrl}/v1/${url.replace(/^\//, '')}`

      const headers = {
        Authorization: `Bearer ${token}`,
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
    const ResponseSchema = Type.Object({
      success: Type.Object({
        id: Type.String(),
      }),
    })

    const address = payload.address.zipCode
      ? {
          line1: payload.address.street,
          line2: payload.address.number,
          line3: payload.address.complement || '',
          neighborhood: payload.address.neighborhood,
          city: payload.address.city,
          state: payload.address.state,
          postal_code: payload.address.zipCode,
        }
      : {
          line1: 'Rua Bernardo Guimaraes',
          line2: '245',
          neighborhood: 'Funcionarios',
          city: 'Belo Horizonte',
          state: 'MG',
          postal_code: '30140080',
        }

    const response = await this.api('customer/new', ResponseSchema, {
      method: 'POST',
      body: JSON.stringify({
        first_name: payload.firstName,
        last_name: payload.lastName,
        email: payload.email,
        taxpayer_id: payload.document,
        customer_type: payload.document.length === 14 ? 'person_legal' : undefined,
        phone_number: payload.phone
          ? `(${payload.phone.areaCode})${payload.phone.number}`
          : undefined,
        address,
      }),
    })

    return response.success.id
  }

  async updateCustomer(payload: UpdateCustomerPayload): Promise<void> {
    const ResponseSchema = Type.Object({
      success: Type.Object({
        id: Type.String(),
      }),
    })

    const address = payload.address.zipCode
      ? {
          line1: payload.address.street,
          line2: payload.address.number,
          line3: payload.address.complement || '',
          neighborhood: payload.address.neighborhood,
          city: payload.address.city,
          state: payload.address.state,
          postal_code: payload.address.zipCode,
        }
      : {
          line1: 'Rua Bernardo Guimaraes',
          line2: '245',
          neighborhood: 'Funcionarios',
          city: 'Belo Horizonte',
          state: 'MG',
          postal_code: '30140080',
        }

    await this.api(`customer/update/${payload.id}`, ResponseSchema, {
      method: 'POST',
      body: JSON.stringify({
        first_name: payload.firstName,
        last_name: payload.lastName,
        email: payload.email,
        phone_number: payload.phone
          ? `(${payload.phone.areaCode})${payload.phone.number}`
          : undefined,
        address,
      }),
    })
  }

  async getCardTokenizationAuth(): Promise<GetCardTokenizationAuthResponse> {
    const token = await this.auth('v1/card/authentication')

    return token
  }

  async createCard(payload: CreateCardPayload): Promise<CreateCardResponse> {
    const token = await this.getCardTokenizationAuth()

    const ResponseSchema = Type.Object({
      id_card: Type.String(),
      holder_name: Type.String(),
      card_brand: Type.String(),
      first4_digits: Type.String(),
      last4_digits: Type.String(),
      expiration_month: Type.String(),
      expiration_year: Type.String(),
    })

    const response = await this.api('card/associate_token_with_customer', ResponseSchema, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        token: payload.token,
        id_customer: payload.customerId,
      }),
    })

    return {
      id: response.id_card,
      holderName: response.holder_name,
      cardBrand: response.card_brand,
      firstDigits: response.first4_digits,
      lastDigits: response.last4_digits,
      expirationMonth: response.expiration_month,
      expirationYear: response.expiration_year,
    }
  }

  async listCards(payload: ListCardsPayload): Promise<ListCardsResponse> {
    const token = await this.getCardTokenizationAuth()

    const CardSchema = Type.Object({
      id_card: Type.String(),
      holder_name: Type.String(),
      card_brand: Type.String(),
      first4_digits: Type.String(),
      last4_digits: Type.String(),
      expiration_month: Type.Number(),
      expiration_year: Type.Number(),
    })
    const ResponseSchema = Type.Object({
      id_customer: Type.String(),
      resource: Type.Literal('cards'),
      default_debit: Type.Union([CardSchema, Type.Null()]),
      items: Type.Array(CardSchema),
    })

    const response = await this.api(`card/list/${payload.customerId}`, ResponseSchema, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    return {
      default: response.default_debit
        ? {
            id: response.default_debit.id_card,
            holderName: response.default_debit.holder_name,
            cardBrand: response.default_debit.card_brand,
            firstDigits: response.default_debit.first4_digits,
            lastDigits: response.default_debit.last4_digits,
            expirationMonth: response.default_debit.expiration_month,
            expirationYear:
              String(response.default_debit.expiration_year).length === 2
                ? response.default_debit.expiration_year
                : response.default_debit.expiration_year - 2000,
          }
        : null,
      items: response.items.map((item) => ({
        id: item.id_card,
        holderName: item.holder_name,
        cardBrand: item.card_brand,
        firstDigits: item.first4_digits,
        lastDigits: item.last4_digits,
        expirationMonth: item.expiration_month,
        expirationYear:
          String(item.expiration_year).length === 2
            ? item.expiration_year
            : item.expiration_year - 2000,
      })),
    }
  }

  async deleteCard(payload: DeleteCardPayload): Promise<void> {
    const token = await this.getCardTokenizationAuth()

    const ResponseSchema = Type.Object({
      deleted: Type.Literal(true),
    })

    await this.api(`card/delete/${payload.customerId}/${payload.cardId}`, ResponseSchema, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  }

  async getMccList(): Promise<GetMccListResponse> {
    const ResponseSchema = Type.Object({
      resource: Type.String(),
      limit: Type.Integer(),
      offset: Type.Integer(),
      page: Type.Integer(),
      total: Type.Integer(),
      query_count: Type.Integer(),
      has_more: Type.Boolean(),
      items: Type.Array(
        Type.Object({
          code: Type.String(),
          category: Type.String(),
          description: Type.Union([Type.String(), Type.Null()]),
        }),
      ),
    })

    const response = await this.api('sellers/mcc_list', ResponseSchema)

    return {
      ...response,
      items: response.items.filter(
        (item) => item.description !== null,
      ) as GetMccListResponse['items'],
    }
  }

  async createSeller(payload: CreateSellerPayload): Promise<CreateSellerResponse> {
    if (payload.accountType === 'company') {
      return await this.createSellerCompany(payload)
    }

    return await this.createSellerIndividual(payload)
  }

  async createSellerIndividual(
    payload: CreateSellerIndividualPayload,
  ): Promise<CreateSellerResponse> {
    const ResponseSchema = Type.Object({
      io_seller_id: Type.String(),
    })

    const response = await this.api('sellers/create/individuals', ResponseSchema, {
      method: 'POST',
      body: JSON.stringify({
        send_welcome_email: false, // FIXME: validar se precisa vir de fora ou sera fixo
        mcc: payload.mcc,
        first_name: payload.firstName,
        last_name: payload.lastName,
        email: payload.email,
        phone_number: `(${payload.telephone.areaCode})${payload.telephone.number}`,
        cpf: payload.document,
        revenue: payload.revenue,
        birthdate: payload.birthdate,
        statement_descriptor: payload.statementDescriptor,
        address: {
          line1: payload.address.street,
          line2: payload.address.number,
          line3: payload.address.complement || '',
          neighborhood: payload.address.neighborhood,
          city: payload.address.city,
          state: payload.address.state,
          country_code: payload.address.country,
          zip_code: payload.address.zipCode,
        },
      }),
    })

    return response.io_seller_id
  }

  async createSellerCompany(payload: CreateSellerCompanyPayload): Promise<CreateSellerResponse> {
    const ResponseSchema = Type.Object({
      io_seller_id: Type.String(),
    })

    const response = await this.api('sellers/create/businesses', ResponseSchema, {
      method: 'POST',
      body: JSON.stringify({
        send_welcome_email: false, // FIXME: validar se precisa vir de fora ou sera fixo
        mcc: payload.mcc,
        statement_descriptor: payload.statementDescriptor,
        revenue: payload.revenue,

        business: {
          name: payload.business.name,
          email: payload.business.email,
          phone_number: `(${payload.business.telephone.areaCode})${payload.business.telephone.number}`,
          cnpj: payload.business.document,
          opening_date: payload.business.openingDate,
        },
        business_address: {
          line1: payload.business.address.street,
          line2: payload.business.address.number,
          line3: '',
          neighborhood: payload.business.address.neighborhood,
          city: payload.business.address.city,
          state: payload.business.address.state,
          country_code: payload.business.address.country,
          zip_code: payload.business.address.zipCode,
        },

        owner: {
          first_name: payload.firstName,
          last_name: payload.lastName,
          email: payload.email,
          phone_number: `(${payload.telephone.areaCode})${payload.telephone.number}`,
          cpf: payload.document,
          birthdate: payload.birthdate,
        },
        owner_address: {
          line1: payload.address.street,
          line2: payload.address.number,
          line3: '',
          neighborhood: payload.address.neighborhood,
          city: payload.address.city,
          state: payload.address.state,
          country_code: payload.address.country,
          zip_code: payload.address.zipCode,
        },
      }),
    })

    return response.io_seller_id
  }

  async updateSeller(payload: UpdateSellerPayload): Promise<UpdateSellerResponse> {
    if (payload.accountType === 'company') {
      return await this.updateSellerCompany(payload)
    }

    return await this.updateSellerIndividual(payload)
  }

  async updateSellerIndividual(
    payload: UpdateSellerIndividualPayload,
  ): Promise<UpdateSellerResponse> {
    const ResponseSchema = Type.Object({
      io_seller_id: Type.String(),
    })

    const response = await this.api(
      `sellers/update/individuals/${payload.sellerId}`,
      ResponseSchema,
      {
        method: 'PATCH',
        body: JSON.stringify({
          send_welcome_email: false, // FIXME: validar se precisa vir de fora ou sera fixo
          mcc: payload.mcc,
          first_name: payload.firstName,
          last_name: payload.lastName,
          email: payload.email,
          phone_number: `(${payload.telephone.areaCode})${payload.telephone.number}`,
          cpf: payload.document,
          revenue: payload.revenue,
          birthdate: payload.birthdate,
          statement_descriptor: payload.statementDescriptor,
          address: {
            line1: payload.address.street,
            line2: payload.address.number,
            line3: payload.address.complement || '',
            neighborhood: payload.address.neighborhood,
            city: payload.address.city,
            state: payload.address.state,
            country_code: payload.address.country,
            zip_code: payload.address.zipCode,
          },
        }),
      },
    )

    return response.io_seller_id
  }

  async updateSellerCompany(payload: UpdateSellerCompanyPayload): Promise<UpdateSellerResponse> {
    const ResponseSchema = Type.Object({
      io_seller_id: Type.String(),
    })

    const response = await this.api(
      `sellers/update/businesses/${payload.sellerId}`,
      ResponseSchema,
      {
        method: 'PATCH',
        body: JSON.stringify({
          send_welcome_email: false, // FIXME: validar se precisa vir de fora ou sera fixo
          mcc: payload.mcc,
          statement_descriptor: payload.statementDescriptor,
          revenue: payload.revenue,

          business: {
            name: payload.business.name,
            email: payload.business.email,
            phone_number: `(${payload.business.telephone.areaCode})${payload.business.telephone.number}`,
            cnpj: payload.business.document,
            opening_date: payload.business.openingDate,
          },
          business_address: {
            line1: payload.business.address.street,
            line2: payload.business.address.number,
            line3: '',
            neighborhood: payload.business.address.neighborhood,
            city: payload.business.address.city,
            state: payload.business.address.state,
            country_code: payload.business.address.country,
            zip_code: payload.business.address.zipCode,
          },

          owner: {
            first_name: payload.firstName,
            last_name: payload.lastName,
            email: payload.email,
            phone_number: `(${payload.telephone.areaCode})${payload.telephone.number}`,
            cpf: payload.document,
            birthdate: payload.birthdate,
          },
          owner_address: {
            line1: payload.address.street,
            line2: payload.address.number,
            line3: '',
            neighborhood: payload.address.neighborhood,
            city: payload.address.city,
            state: payload.address.state,
            country_code: payload.address.country,
            zip_code: payload.address.zipCode,
          },
        }),
      },
    )

    return response.io_seller_id
  }

  async deleteSeller(payload: DeleteSellerPayload): Promise<DeleteSellerResponse> {
    const ResponseSchema = Type.Object({
      id: Type.String(),
      resource: Type.String(),
      type: Type.String(),
      deleted: Type.Boolean(),
    })

    return await this.api(
      `sellers/delete/${payload.sellerId}/${payload.document}`,
      ResponseSchema,
      {
        method: 'DELETE',
      },
    )
  }

  async getBalance(payload: GetBalancePayload): Promise<GetBalanceResponse> {
    const ResponseSchema = Type.Object({
      items: Type.Object({
        current_balance: Type.Union([Type.String(), Type.Null()]),
        account_balance: Type.Union([Type.String(), Type.Null()]),
      }),
    })

    const response = await this.api(`sellers/get/${payload.sellerId}/balances`, ResponseSchema)

    return {
      availableBalance: Number(response.items.current_balance || 0),
      pendingBalance: Number(response.items.account_balance || 0),
    }
  }

  private convertTransactionStatus(status: string) {
    switch (status) {
      case 'pending':
        return 'pending' as const
      case 'succeeded':
        return 'paid' as const
      default:
        return 'failed' as const
    }
  }

  async makeTransaction(payload: MakeTransactionPayload): Promise<MakeTransactionResponse> {
    const ResponseSchema = Type.Object({
      success: Type.Intersect([
        Type.Object({
          id: Type.String(),
          status: Type.String(),
        }),
        Type.Union([
          Type.Object({
            payment_type: Type.Literal('credit'),
          }),
          Type.Object({
            payment_type: Type.Literal('pix'),
            pix_qrcode_url: Type.String(),
            payment_method: Type.Object({
              qr_code: Type.Object({
                emv: Type.String(),
              }),
              expiration_date: Type.String(),
            }),
          }),
          Type.Object({
            payment_type: Type.Literal('boleto'),
            payment_method: Type.Object({
              url: Type.String(),
              barcode: Type.String(),
              expiration_date: Type.String(),
            }),
          }),
        ]),
      ]),
    })

    const response = await this.api(`transaction/new/${payload.customerId}`, ResponseSchema, {
      method: 'POST',
      body: JSON.stringify({
        id_card: payload.type === 'credit' ? payload.cardId : undefined,
        io_seller_id: payload.sellerId,
        amount: payload.amount,
        // reference_id: 'xxx',
        currency: payload.currency,
        // FIXME: Alterar para valores reais
        description: 'Compra online',
        statement_descriptor: 'Compra online',
        capture: true,
        installment_plan:
          payload.type === 'credit'
            ? {
                number_installments: payload.installments,
              }
            : undefined,
        payment_type: payload.type,
        split_rules: payload.splitRules.map((rule) => ({
          receiver: rule.sellerId,
          receiver_fee_type: rule.feeType,
          split_type: rule.splitType,
          split_value: rule.splitValue,
        })),
      }),
    })

    const data = {
      id: response.success.id,
      status: this.convertTransactionStatus(response.success.status),
    }

    if (response.success.payment_type === 'boleto') {
      return {
        ...data,
        type: 'boleto',
        boletoUrl: response.success.payment_method.url,
        barcode: response.success.payment_method.barcode,
        expirationDate: response.success.payment_method.expiration_date,
      }
    }

    if (response.success.payment_type === 'pix') {
      return {
        ...data,
        type: 'pix',
        qrcodeUrl: response.success.pix_qrcode_url,
        code: response.success.payment_method.qr_code.emv,
        expirationDate: response.success.payment_method.expiration_date,
      }
    }

    return {
      ...data,
      type: 'credit',
    }
  }

  private async tokenizeBankAccount({
    sellerId,
    ...payload
  }: CreateBankAccountPayload): Promise<string> {
    const ResponseSchema = Type.Object({
      id: Type.String(),
    })

    const response = await this.api(`sellers/bank_accounts/tokenize/${sellerId}`, ResponseSchema, {
      method: 'POST',
      body: JSON.stringify({
        holder_name: payload.name,
        bank_code: payload.bankCode,
        routing_number: payload.agency,
        account_number: payload.accountNumber,
        type: payload.type,
        ...(payload.documentType === 'cnpj'
          ? { ein: payload.document }
          : { taxpayer_id: payload.document }),
      }),
    })

    return response.id
  }

  async createBankAccount(payload: CreateBankAccountPayload): Promise<CreateBankAccountResponse> {
    const token = await this.tokenizeBankAccount(payload)

    const ResponseSchema = Type.Object({
      id: Type.String(),
      bank_name: Type.String(),
    })

    const response = await this.api(
      'sellers/bank_accounts/associate_bank_account',
      ResponseSchema,
      {
        method: 'POST',
        body: JSON.stringify({
          io_seller_id: payload.sellerId,
          token: token,
        }),
      },
    )

    return {
      id: response.id,
      bankName: response.bank_name,
    }
  }

  async deleteBankAccount(payload: DeleteBankAccountPayload): Promise<void> {
    const ResponseSchema = Type.Object({
      deleted: Type.Boolean(),
    })

    await this.api(
      `sellers/bank_accounts/delete/${payload.sellerId}/${payload.id}`,
      ResponseSchema,
      {
        method: 'DELETE',
      },
    )
  }

  private convertTransferStatus(status: string) {
    switch (status) {
      case 'succeeded':
        return 'completed' as const
      case 'pending':
        return 'pending' as const
      case 'canceled':
        return 'canceled' as const
      default:
        return 'failed' as const
    }
  }

  async makeTransfer(payload: MakeTransferPayload): Promise<MakeTransferResponse> {
    const ResponseSchema = Type.Union([
      Type.Object({
        id: Type.String(),
        status: Type.Union([
          Type.Literal('succeeded'),
          Type.Literal('pending'),
          Type.Literal('canceled'),
          Type.Literal('failed'),
        ]),
        error: Type.Optional(Type.Null()),
      }),
      Type.Object({
        error: Type.Object({
          message: Type.String(),
        }),
      }),
    ])

    const response = await this.api(
      `sellers/transfers/new/${payload.sellerId}/${payload.bankAccountId}`,
      ResponseSchema,
      {
        method: 'POST',
        body: JSON.stringify({
          amount: payload.amount,
          // FIXME: Alterar para valores reais
          statement_descriptor: 'TED statement_descriptor',
          description: 'TED description',
        }),
      },
    )

    if (response.error) {
      throw new Error(response.error.message)
    }

    return {
      id: response.id,
      status: this.convertTransferStatus(response.status),
    }
  }

  async refundTransaction(payload: RefundTransactionPayload): Promise<RefundTransactionResponse> {
    const ResponseSchema = Type.Object({
      id: Type.String(),
      voided: Type.Boolean(),
      status: Type.Union([Type.Literal('canceled'), Type.Literal('succeeded')]),
      payment_type: Type.Union([Type.Literal('credit'), Type.Literal('pix')]),
    })

    const response = await this.api(`transaction/void/${payload.id}`, ResponseSchema, {
      method: 'POST',
      body: JSON.stringify({
        amount: payload.amount,
      }),
    })

    return {
      id: response.id,
      voided: response.voided,
      status: response.status,
      paymentType: response.payment_type,
    }
  }

  async createRecurrencePlan(
    payload: CreateRecurrencePlanPayload,
  ): Promise<CreateRecurrencePlanResponse> {
    const ResponseSchema = Type.Object({
      id: Type.String(),
      status: Type.String(),
    })

    const name = payload.name.replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 31)

    const response = await this.api('recurrence/plan', ResponseSchema, {
      method: 'POST',
      body: JSON.stringify({
        frequency: payload.frequency,
        interval: payload.interval,
        duration: payload.duration,
        tolerance_period: payload.tolerancePeriod,
        grace_period: payload.gracePeriod,
        amount: payload.amount,
        setup_amount: payload.setupAmount,
        name: name.length < 5 ? `Plano ${name}` : name,
        description: payload.description.replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 599),
      }),
    })

    return {
      id: response.id,
      status: response.status,
    }
  }

  async createRecurrenceSubscription(
    payload: CreateRecurrenceSubscriptionPayload,
  ): Promise<CreateRecurrenceSubscriptionResponse> {
    const ResponseSchema = Type.Object({
      id: Type.String(),
      status: Type.String(),
    })

    const response = await this.api('recurrence/subscription', ResponseSchema, {
      method: 'POST',
      body: JSON.stringify({
        id_recurrence_plan: payload.recurrenceId,
        id_customer: payload.customerId,
        id_card: payload.cardId,
        due_date: payload.dueDate,
        expiration_date: payload.expirationDate,
      }),
    })

    return {
      id: response.id,
      status: response.status,
    }
  }

  async updateRecurrenceSubscription(payload: UpdateRecurrenceSubscriptionPayload): Promise<void> {
    const ResponseSchema = Type.Object({
      id: Type.String(),
      status: Type.String(),
    })

    await this.api(`recurrence/subscription/${payload.subscriptionId}`, ResponseSchema, {
      method: 'PUT',
      body: JSON.stringify({
        id_card: payload.cardId,
      }),
    })
  }

  async deleteRecurrenceSubscription(payload: DeleteRecurrenceSubscriptionPayload): Promise<void> {
    const ResponseSchema = Type.Object({
      id: Type.String(),
      status: Type.String(),
    })

    await this.api(`recurrence/subscription/${payload.subscriptionId}`, ResponseSchema, {
      method: 'DELETE',
    })
  }

  async createPosterioriSplit(
    payload: CreatePosterioriSplitPayload,
  ): Promise<CreatePosterioriSplitResponse> {
    const ResponseSchema = Type.Array(
      Type.Object({
        id: Type.String(),
        resource: Type.Literal('split_rule'),
      }),
    )

    const split = await this.api(
      `split_rules/${payload.transactionId}/create_posteriori`,
      ResponseSchema,
      {
        method: 'POST',
        body: JSON.stringify({
          receiver: payload.sellerId,
          split_percentage: payload.commissionPercentage,
          charge_processing_fee: false,
        }),
      },
    )

    return { splitId: split[0]!.id }
  }

  async getInvoiceDetails(payload: GetInvoiceDetailsPayload): Promise<GetInvoiceDetailsResponse> {
    const ResponseSchema = Type.Object({
      id: Type.String(),
      status: Type.String(),
      transactions: Type.Array(
        Type.Object({
          id_transaction: Type.String(),
        }),
      ),
    })

    const response = await this.api(`recurrence/invoice/id/${payload.invoiceId}`, ResponseSchema)

    return {
      id: response.id,
      status: response.status,
      transactions: response.transactions.map((transaction) => transaction.id_transaction),
    }
  }

  async getTransactionDetails(
    payload: GetTransactionDetailsPayload,
  ): Promise<GetTransactionDetailsResponse> {
    const ResponseSchema = Type.Object({
      success: Type.Object({
        id: Type.String(),
        status: Type.String(),
        amount: Type.String(),
        customer: Type.Union([Type.String(), Type.Null()]),
        created_at: Type.String(),
      }),
    })

    const response = await this.api(`transaction/get/${payload.transactionId}`, ResponseSchema)

    return {
      id: response.success?.id,
      status: response.success?.status,
      amount: Math.round(Number.parseFloat(response.success?.amount) * 100),
      customer: response.success?.customer,
      createdAt: new Date(response.success?.created_at),
    }
  }
}
