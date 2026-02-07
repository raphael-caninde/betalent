import { createPaymentsApi } from '@clickmax/payments-sdk'
import { paymentHttpClient } from '@/shared/api/http-client'

export const paymentsRepository = createPaymentsApi(paymentHttpClient)
