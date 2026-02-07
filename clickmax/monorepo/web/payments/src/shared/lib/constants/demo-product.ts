import type { GetOfferCheckout2xx } from '@clickmax/payments-sdk'

export const DemoProduct: GetOfferCheckout2xx = {
  isOTO: false,
  isAnyOfferPending: true,
  isPreview: true,
  isRecurrent: false,
  isSellerPending: false,
  methods: {
    boleto: {
      active: true,
    },
    credit: {
      active: true,
      installments: [{ installment: 1, value: 0 }],
    },
    pix: {
      active: true,
    },
    recurrence: null,
  },
  name: '',
  orderBumps: [],
  originalPrice: 10,
  showTimer: false,
  thumbnailImage: '',
  isAffiliationSuspended: true,
  requiredAddress: true,
  defaultInstallment: 1,
}
