import { createPaymentsApi } from '@clickmax/payments-sdk'
import { paymentsHttpClient } from './http-client'

export const paymentsRepository = createPaymentsApi(paymentsHttpClient)
