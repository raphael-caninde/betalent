import { createPaymentsApi } from '@clickmax/payments-sdk'
import { paymentHttpClient } from './http-client'

export const paymentRepository = createPaymentsApi(paymentHttpClient)
