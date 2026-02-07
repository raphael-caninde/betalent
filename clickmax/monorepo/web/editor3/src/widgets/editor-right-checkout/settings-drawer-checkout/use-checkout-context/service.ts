import type { GetCheckoutStylePayload, PaymentRepository } from '@/shared/api/payment-repository'

export interface PaymentService {
  get(payload: GetCheckoutStylePayload): ReturnType<PaymentRepository['getCheckoutStyle']>

  /* update(payload: AssetFolder): ReturnType<AssetFolderRepository['update']> */
}

export class PaymentServiceImpl implements PaymentService {
  private repository: PaymentRepository

  constructor(args: { repository: PaymentRepository }) {
    this.repository = args.repository
  }

  get(payload: GetCheckoutStylePayload) {
    return this.repository.getCheckoutStyle(payload)
  }
}
