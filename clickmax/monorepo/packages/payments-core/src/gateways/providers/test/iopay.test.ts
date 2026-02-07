import { generateCnpj, generateCpf } from 'cpf_and_cnpj-generator'
import { expect, suite, test } from 'vitest'
import { TestEnv } from '../../../util/test/environment.js'
import { IoPay } from '../iopay.js'

suite.runIf(TestEnv.CLICKMAX_TEST_IOPAY)('IoPay', () => {
  const baseUrl = 'https://sandbox.api.iopay.com.br/api/'

  test('Create instance', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    expect(iopay).toHaveProperty('api')
  })

  test('Create customer', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const customerId = await iopay.createCustomer({
      firstName: 'Tester',
      lastName: '',
      email: 'tester@clickmax.io',
      document: '',
      phone: undefined,
      address: {
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: 'SP',
        state: 'SP',
        country: 'BR',
        zipCode: '',
      },
    })

    expect(customerId).toBeDefined()
  })

  test('Update customer', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    await iopay.updateCustomer({
      id: '29bb196455dd4ae890a4f24c8aaf15b2',
      firstName: 'Tester',
      lastName: '',
      email: 'tester@clickmax.io',
      phone: undefined,
      address: {
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: 'SP',
        state: 'SP',
        country: 'BR',
        zipCode: '',
      },
    })
  })

  test('Get card tokenization auth', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const token = await iopay.getCardTokenizationAuth()

    expect(token).toBeDefined()
  })

  test('Create and delete card', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const token = await iopay.getCardTokenizationAuth()
    const response = await fetch(`${baseUrl}v1/card/tokenize/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        holder_name: 'Tester Clickmax',
        expiration_month: 10,
        expiration_year: 26,
        card_number: '5138692036125449',
        security_code: '456',
      }),
    })

    const json = await response.json()

    expect((json as any).id).toBeDefined()

    const card = await iopay.createCard({
      token: (json as any).id,
      customerId: 'ff3391703f1c4e4a95bcc7801053115c',
    })

    expect(card).toBeDefined()
    expect(card).toStrictEqual({
      id: expect.any(String),
      holderName: 'Tester Clickmax',
      cardBrand: 'MasterCard',
      firstDigits: '5138',
      lastDigits: '5449',
      expirationMonth: '10',
      expirationYear: '26',
    })

    await iopay.deleteCard({
      customerId: 'ff3391703f1c4e4a95bcc7801053115c',
      cardId: card.id,
    })
  })

  test('List mcc', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const { items } = await iopay.getMccList()

    expect(items).toBeDefined()
    expect(items).toEqual(
      expect.arrayContaining([
        {
          code: expect.any(String),
          category: expect.any(String),
          description: expect.any(String),
        },
      ]),
    )
  })

  test('Create seller individual', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const sellerId = await iopay.createSellerIndividual({
      mcc: 5965,
      firstName: 'Tester',
      lastName: 'Clickmax',
      email: 'create-seller-individual@clickmax.io',
      document: generateCpf(),
      revenue: 1000000,
      telephone: {
        countryCode: '55',
        areaCode: '11',
        number: '999999999',
      },
      birthdate: '1990-01-01',
      statementDescriptor: 'Tester',
      address: {
        street: 'street',
        number: '10',
        complement: null,
        neighborhood: 'neighborhood',
        city: 'city',
        state: 'RS',
        country: 'BR',
        zipCode: '00000-000',
      },
    })

    expect(sellerId).toBeDefined()
  })

  test('Create seller company', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const sellerId = await iopay.createSellerCompany({
      mcc: 5965,
      firstName: 'Tester',
      lastName: 'Clickmax',
      email: 'create-seller-company@clickmax.io',
      document: generateCpf(),
      revenue: 1000000,
      telephone: {
        countryCode: '55',
        areaCode: '11',
        number: '999999999',
      },
      birthdate: '1990-01-01',
      statementDescriptor: 'Tester',
      address: {
        street: 'street',
        number: '10',
        complement: null,
        neighborhood: 'neighborhood',
        city: 'city',
        state: 'RS',
        country: 'BR',
        zipCode: '00000-000',
      },
      business: {
        name: 'Tester Company',
        document: generateCnpj(),
        openingDate: '2020-01-01',
        email: 'create-seller-business@clickmax.io',
        telephone: {
          countryCode: '55',
          areaCode: '22',
          number: '999999999',
        },
        address: {
          street: 'street',
          number: '99',
          complement: null,
          neighborhood: 'neighborhood',
          city: 'city',
          state: 'RS',
          country: 'BR',
          zipCode: '00000-000',
        },
      },
    })

    expect(sellerId).toBeDefined()
  })

  test('Update seller individual', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const sellerId = await iopay.updateSellerIndividual({
      sellerId: '17db1bca-b85e-4194-99eb-e14901207f17',
      mcc: 5965,
      firstName: 'Tester',
      lastName: 'Clickmax',
      email: 'create-seller-individual@clickmax.io',
      document: generateCpf(),
      revenue: 1000000,
      telephone: {
        countryCode: '55',
        areaCode: '11',
        number: '999999999',
      },
      birthdate: '1990-01-01',
      statementDescriptor: 'Tester',
      address: {
        street: 'street',
        number: '10',
        complement: null,
        neighborhood: 'neighborhood',
        city: 'city',
        state: 'RS',
        country: 'BR',
        zipCode: '00000-000',
      },
    })

    expect(sellerId).toBeDefined()
  })

  test('Update seller company', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const sellerId = await iopay.updateSellerCompany({
      sellerId: 'ebe70552-edc8-4bba-9861-24ce9eb1cbd5',
      mcc: 5965,
      firstName: 'Tester',
      lastName: 'Clickmax',
      email: 'create-seller-company@clickmax.io',
      document: generateCpf(),
      revenue: 1000000,
      telephone: {
        countryCode: '55',
        areaCode: '11',
        number: '999999999',
      },
      birthdate: '1990-01-01',
      statementDescriptor: 'Tester',
      address: {
        street: 'street',
        number: '10',
        complement: null,
        neighborhood: 'neighborhood',
        city: 'city',
        state: 'RS',
        country: 'BR',
        zipCode: '00000-000',
      },
      business: {
        name: 'Tester Company',
        document: generateCnpj(),
        openingDate: '2020-01-01',
        email: 'create-seller-business@clickmax.io',
        telephone: {
          countryCode: '55',
          areaCode: '22',
          number: '999999999',
        },
        address: {
          street: 'street',
          number: '99',
          complement: null,
          neighborhood: 'neighborhood',
          city: 'city',
          state: 'RS',
          country: 'BR',
          zipCode: '00000-000',
        },
      },
    })

    expect(sellerId).toBeDefined()
  })

  test('Get seller balance', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const { availableBalance, pendingBalance } = await iopay.getBalance({
      sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
    })

    expect(availableBalance).toBeDefined()
    expect(pendingBalance).toBeDefined()
  })

  test('Make credit card transaction, create posteriori split and refund', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const transaction = await iopay.makeTransaction({
      customerId: 'ff3391703f1c4e4a95bcc7801053115c',
      sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
      cardId: '26a41a8f4d054a6da9db229244b72fe2',
      type: 'credit',
      currency: 'BRL',
      amount: 10000,
      installments: 1,
      splitRules: [
        {
          sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
          feeType: 'full',
          splitType: 'percent',
          splitValue: 20,
        },
      ],
    })

    expect(transaction).toBeDefined()
    expect(transaction).toStrictEqual({
      id: expect.any(String),
      status: 'paid',
      type: 'credit',
    })

    await iopay.createPosterioriSplit({
      transactionId: transaction.id,
      sellerId: '17db1bca-b85e-4194-99eb-e14901207f17',
      commissionPercentage: 15.52,
    })

    await iopay.refundTransaction({
      id: transaction.id,
      amount: 10000,
    })
  })

  test('Make pix transaction', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const transaction = await iopay.makeTransaction({
      customerId: 'ff3391703f1c4e4a95bcc7801053115c',
      sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
      type: 'pix',
      currency: 'BRL',
      amount: 10000,
      splitRules: [
        {
          sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
          feeType: 'full',
          splitType: 'percent',
          splitValue: 99,
        },
      ],
    })

    expect(transaction).toBeDefined()
    expect(transaction).toStrictEqual({
      id: expect.any(String),
      status: 'pending',
      type: 'pix',
      qrcodeUrl: expect.any(String),
      code: expect.any(String),
      expirationDate: expect.any(String),
    })
  })

  test('Make boleto transaction', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const transaction = await iopay.makeTransaction({
      customerId: '51d095077af34e3e83a6a790281f6f89',
      sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
      type: 'boleto',
      currency: 'BRL',
      amount: 10000,
      splitRules: [
        {
          sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
          feeType: 'full',
          splitType: 'percent',
          splitValue: 99,
        },
      ],
    })

    expect(transaction).toBeDefined()
    expect(transaction).toStrictEqual({
      id: expect.any(String),
      status: 'pending',
      type: 'boleto',
      boletoUrl: expect.any(String),
      barcode: expect.any(String),
      expirationDate: expect.any(String),
    })
  })

  test('Create bank account', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const transaction = await iopay.createBankAccount({
      sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
      name: 'Teste Fulano',
      bankCode: '341',
      agency: '0300',
      accountNumber: '00183412',
      documentType: 'cpf',
      document: '67583922011',
      type: 'checking',
    })

    expect(transaction).toBeDefined()
    expect(transaction).toStrictEqual({
      id: expect.any(String),
      bankName: 'Itaú Unibanco S.A.',
    })
  })

  test('Delete bank account', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const transaction = await iopay.createBankAccount({
      sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
      name: 'Teste Fulano',
      bankCode: '341',
      agency: '0300',
      accountNumber: '00183412',
      documentType: 'cpf',
      document: '67583922011',
      type: 'checking',
    })

    expect(transaction).toBeDefined()
    expect(transaction).toStrictEqual({
      id: expect.any(String),
      bankName: 'Itaú Unibanco S.A.',
    })

    await iopay.deleteBankAccount({
      sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
      id: transaction.id,
    })
  })

  test('Make transfer', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    await iopay.makeTransfer({
      sellerId: '2940f065-56cf-45c0-a04d-a3e23020bbc8',
      bankAccountId: '816ef7f279a34ef08b1db717eed0d28b',
      amount: 10000,
    })
  })

  test('Create recurrence plan', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const plan = await iopay.createRecurrencePlan({
      frequency: 'monthly',
      interval: 1,
      duration: 12,
      tolerancePeriod: 2,
      gracePeriod: 1,
      amount: 1899,
      setupAmount: 1,
      name: 'Plano Promocional Mensal XYZ-WK',
      description: 'Plano destinado para XYZ...',
    })

    expect(plan).toBeDefined()
    expect(plan).toStrictEqual({
      id: expect.any(String),
      status: 'active',
    })
  })

  test('Create and update recurrence subscription', async () => {
    const iopay = await IoPay.createConnection('id', 'iopay', baseUrl)

    const subscription = await iopay.createRecurrenceSubscription({
      customerId: 'ff3391703f1c4e4a95bcc7801053115c',
      cardId: '26a41a8f4d054a6da9db229244b72fe2',
      recurrenceId: '3d106026-f330-40e4-8136-2e6e946fac69',
      dueDate: new Date(new Date().setDate(new Date().getDate() + 1)),
      expirationDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
    })

    expect(subscription).toBeDefined()
    expect(subscription).toStrictEqual({
      id: expect.any(String),
      status: 'active',
    })

    await iopay.updateRecurrenceSubscription({
      cardId: '3408b34ab05d48ecb30940514b9edc54',
      subscriptionId: subscription.id,
    })
  })
})
