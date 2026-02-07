import { expect, test } from 'vitest'
import { testSetup } from '../../util/test/setup.js'

test('Throw Invalid payment method', async () => {
  const services = (await testSetup('Throw Invalid payment method')).services

  // const services = createServices(paymentsDb)

  await expect(() =>
    services.transaction.validateTransactionConfigs(
      {
        credit: {
          active: true,
          installments: 1,
        },
        pix: {
          active: true,
        },
        boleto: {
          active: true,
        },
        recurrence: null,
      },
      // @ts-expect-error
      { type: 'XYZ' },
    ),
  ).rejects.toThrow('Invalid payment method')
})

test('Throw Invalid payment method', async () => {
  const services = (await testSetup('Throw Invalid payment method')).services

  await expect(() =>
    services.transaction.validateTransactionConfigs(
      {
        credit: {
          active: true,
        },
        pix: {
          active: false,
        },
        boleto: {
          active: false,
        },
        recurrence: {
          frequency: 'monthly',
          duration: 1,
          gracePeriod: 0,
          interval: 1,
          tolerancePeriod: 0,
        },
      },
      { type: 'credit', installments: 12 },
    ),
  ).rejects.toThrow('Invalid payment method')
})

test('Throw Payment method not active', async () => {
  const services = (await testSetup('Throw Payment method not active')).services

  await expect(() =>
    services.transaction.validateTransactionConfigs(
      {
        credit: {
          active: false,
          installments: 1,
        },
        pix: {
          active: false,
        },
        boleto: {
          active: false,
        },
        recurrence: null,
      },
      { type: 'boleto' },
    ),
  ).rejects.toThrow('Payment method not active')
})

test('Throw Invalid installments', async () => {
  const services = (await testSetup('Throw Invalid installments')).services

  await expect(() =>
    services.transaction.validateTransactionConfigs(
      {
        credit: {
          active: true,
          installments: null,
        },
        pix: {
          active: true,
        },
        boleto: {
          active: true,
        },
        recurrence: null,
      },
      { type: 'credit', installments: 2 },
    ),
  ).rejects.toThrow('Invalid installments')
})

test('Throw Invalid installments', async () => {
  const services = (await testSetup('Throw Invalid installments')).services

  await expect(() =>
    services.transaction.validateTransactionConfigs(
      {
        credit: {
          active: true,
          installments: null,
        },
        pix: {
          active: true,
        },
        boleto: {
          active: true,
        },
        recurrence: null,
      },
      { type: 'credit', installments: 2 },
    ),
  ).rejects.toThrow('Invalid installments')
})

test('Throw Invalid installments', async () => {
  const services = (await testSetup('Throw Invalid installments')).services

  await expect(() =>
    services.transaction.validateTransactionConfigs(
      {
        credit: {
          active: true,
          installments: 15,
        },
        pix: {
          active: true,
        },
        boleto: {
          active: true,
        },
        recurrence: null,
      },
      { type: 'credit', installments: 15 },
    ),
  ).rejects.toThrow('Invalid installments')
})

test('Throw Invalid installments', async () => {
  const services = (await testSetup('Throw Invalid installments')).services

  await expect(() =>
    services.transaction.validateTransactionConfigs(
      {
        credit: {
          active: true,
          installments: -5,
        },
        pix: {
          active: true,
        },
        boleto: {
          active: true,
        },
        recurrence: null,
      },
      { type: 'credit', installments: -5 },
    ),
  ).rejects.toThrow('Invalid installments')
})

test('validate null installments', async () => {
  const services = (await testSetup('validate null installments')).services

  await services.transaction.validateTransactionConfigs(
    {
      credit: {
        active: true,
        installments: null,
      },
      pix: {
        active: true,
      },
      boleto: {
        active: true,
      },
      recurrence: null,
    },
    { type: 'credit', installments: 1 },
  )
})

test('validate', async () => {
  const services = (await testSetup('validate')).services

  await services.transaction.validateTransactionConfigs(
    {
      credit: {
        active: true,
        installments: 5,
      },
      pix: {
        active: true,
      },
      boleto: {
        active: true,
      },
      recurrence: null,
    },
    { type: 'credit', installments: 5 },
  )
})
