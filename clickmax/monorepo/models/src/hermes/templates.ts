import { Type } from '@sinclair/typebox'
import { EmailSchema, HttpSchema, TelephoneSchema, Uuid } from '../base/schema.js'

export const ClickMaxTokenCompleteRegistrationTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-token-complete-registration-template'),
    model: Type.Object({
      tokenCode: Type.String(),
      tokenLink: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxTokenCompleteRegistrationTemplate',
  },
)

export const ClickMaxCanceledSubscriptionTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-canceled-subscription-template'),
    model: Type.Object({
      linkSeeDetails: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxCanceledSubscriptionTemplate',
  },
)

export const ClickMaxBoletoGeneratedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-boleto-generated-template'),
    model: Type.Object({
      productName: Type.String(),
      expirationDate: Type.String(),
      code: Type.String(),
      linkSeeBoleto: Type.String(),
      supportEmail: EmailSchema,
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxBoletoGeneratedTemplate',
  },
)

export const ClickMaxPurchaseFilesTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-purchase-files-template'),
    model: Type.Object({
      name: Type.String(),
      imgProduct: HttpSchema,
      productName: Type.String(),
      descriptionProduct: Type.String(),
      accessLink: Type.String(),
      purchaseDate: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxPurchaseFilesTemplate',
  },
)

export const ClickMaxGenericDeliveryTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-generic-delivery'),
    model: Type.Object({
      name: Type.String(),
      imgProduct: HttpSchema,
      productName: Type.String(),
      accessLink: Type.String(),
      supportEmail: EmailSchema,
      email: EmailSchema,
      offerType: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxGenericDeliveryTemplate',
  },
)

export const ClickMaxFinalizePurchasePixTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-finalize-purchase-pix-template'),
    model: Type.Object({
      productName: Type.String(),
      imgQRCode: Type.String(),
      pixCode: Type.String(),
      supportEmail: EmailSchema,
      email: Type.String(),
      expirationDateTime: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxFinalizePurchasePixTemplate',
  },
)

export const ClickMaxPurchaseReceiptTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-purchase-receipt-template'),
    model: Type.Object({
      productName: Type.String(),
      transactionId: Uuid,
      purchaseDate: Type.String(),
      accessMonths: Type.Number(),
      subtotal: Type.String(),
      discount: Type.String(),
      total: Type.String(),
      email: Type.String(),
      supportEmail: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxPurchaseReceiptTemplate',
  },
)

export const ClickMaxFinalizePurchaseCreditTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-finalize-purchase-credit-template'),
    model: Type.Object({
      productName: Type.String(),
      supportEmail: EmailSchema,
      email: EmailSchema,
      transactionId: Uuid,
      purchaseDate: Type.String(),
      subtotal: Type.String(),
      discount: Type.String(),
      total: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxFinalizePurchaseCreditTemplate',
  },
)

export const ClickMaxCheckoutFailedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-checkout-failed-template'),
    model: Type.Object({
      productName: Type.String(),
      purchaseDate: Type.String(),
      paymentType: Type.String(),
      total: Type.String(),
      helpCenter: Type.String(),
      email: EmailSchema,
      linkCheckout: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxCheckoutFailedTemplate',
  },
)

export const ClickMaxSubscriptionCreatedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-subscription-created-template'),
    model: Type.Object({
      productName: Type.String(),
      supportEmail: EmailSchema,
      email: EmailSchema,
      name: Type.String(),
      transactionId: Uuid,
      purchaseDate: Type.String(),
      subtotal: Type.String(),
      discount: Type.String(),
      total: Type.String(),
      accessMonths: Type.Number(),
      gracePeriod: Type.Optional(Type.Number()),
    }),
  },
  {
    $id: 'ClickMaxSubscriptionCreatedTemplate',
  },
)

export const ClickMaxPixExpiredTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-checkout-pix-expired'),
    model: Type.Object({
      productName: Type.String(),
      linkCheckout: Type.String(),
      helpCenter: Type.String(),
      email: EmailSchema,
    }),
  },
  {
    $id: 'ClickMaxPixExpiredTemplate',
  },
)

export const ClickMaxOverdueBoletoTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-checkout-overdue-boleto'),
    model: Type.Object({
      productName: Type.String(),
      expirationDate: Type.String(),
      linkCheckout: Type.String(),
      helpCenter: Type.String(),
      email: EmailSchema,
    }),
  },
  {
    $id: 'ClickMaxOverdueBoletoTemplate',
  },
)

export const ClickMaxNewConquestTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-new-conquest-template'),
    model: Type.Object({
      valueLevel: Type.String(),
      linkSeeDetails: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxNewConquestTemplate',
  },
)

export const ClickMaxBankAccountRegisteredTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-bank-account-registered-template'),
    model: Type.Object({
      name: Type.String(),
      socialReason: Type.String(),
      cnpj: Type.String(),
      linkSeeDetails: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxBankAccountRegisteredTemplate',
  },
)

export const ClickMaxTrialPeriodEndingTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-trial-period-ending-template'),
    model: Type.Object({
      name: Type.String(),
      remainingDays: Type.String(),
      linkGetPlans: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxTrialPeriodEndingTemplate',
  },
)

export const ClickMaxExpiredPlanDetailsTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-expired-plan-details-template'),
    model: Type.Object({
      deadlineDate: Type.String(),
      renewPlanLink: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxExpiredPlanDetailsTemplate',
  },
)

export const ClickMaxExpiredPlanTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-expired-plan-template'),
    model: Type.Object({
      deadlineDate: Type.String(),
      renewPlanLink: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxExpiredPlanTemplate',
  },
)

export const ClickMaxProductUnderReviewTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-product-under-review-template'),
    model: Type.Object({
      name: Type.String(),
      firstTwoLettersProductName: Type.String(),
      productName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxProductUnderReviewTemplate',
  },
)

export const ClickMaxProductApprovedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-product-approved-template'),
    model: Type.Object({
      productName: Type.String(),
      firstTwoLettersProductName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxProductApprovedTemplate',
  },
)

export const ClickMaxRefusedProductTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-refused-product-template-with-reason'),
    model: Type.Object({
      productName: Type.String(),
      firstTwoLettersProductName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
      refusedReason: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxRefusedProductTemplate',
  },
)

export const ClickMaxTransferRequestedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-transfer-requested-template'),
    model: Type.Object({
      value: Type.String(),
      helpCenter: Type.String(),
      linkHowCreateSalesFunnel: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxTransferRequestedTemplate',
  },
)

export const ClickMaxResetPasswordTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-reset-password-template'),
    model: Type.Object({
      code: Type.String(),
      helpCenter: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxResetPasswordTemplate',
  },
)

export const ClickMaxDetailedSalesReportTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-detailed-sales-report-template'),
    model: Type.Object({
      firstTwoLettersProductName: Type.String(),
      productName: Type.String(),
      month: Type.String(),

      valueNetGain: Type.String(),
      imgArrowNetGain: Type.String(),
      percentageNetGain: Type.String(),
      imgGraphNetGain: Type.String(),

      valueCanceled: Type.String(),
      imgArrowCanceled: Type.String(),
      percentageCanceled: Type.String(),
      imgGraphCanceled: Type.String(),

      valueTotalSales: Type.String(),
      imgArrowTotalSales: Type.String(),
      percentageTotalSales: Type.String(),
      imgGraphTotalSales: Type.String(),

      valueTotalInvoices: Type.String(),
      imgArrowTotalInvoices: Type.String(),
      percentageTotalInvoices: Type.String(),

      valuePaids: Type.String(),
      imgArrowPaids: Type.String(),
      percentagePaids: Type.String(),

      valueOpen: Type.String(),
      imgArrowOpen: Type.String(),
      percentageOpen: Type.String(),

      valueInRecovery: Type.String(),
      imgArrowInRecovery: Type.String(),
      percentageInRecovery: Type.String(),

      valueRefunded: Type.String(),
      imgArrowRefunded: Type.String(),
      percentageRefunded: Type.String(),

      valueCanceled2: Type.String(),
      imgArrowCanceled2: Type.String(),
      percentageCanceled2: Type.String(),

      valueExpired: Type.String(),
      imgArrowExpired: Type.String(),
      percentageExpired: Type.String(),

      valueDuplicates: Type.String(),
      imgArrowDuplicates: Type.String(),
      percentageDuplicates: Type.String(),

      linkExportCsv: Type.String(),
      linkSeeDetails: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxDetailedSalesReportTemplate',
  },
)

export const ClickMaxSimpleSalesReportTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-simple-sales-report-template'),
    model: Type.Object({
      firstTwoLettersProductName: Type.String(),
      productName: Type.String(),
      month: Type.String(),
      valueTotalSales: Type.String(),
      valueTotalAccesses: Type.String(),
      percentageICV: Type.String(),
      linkExportCsv: Type.String(),
      linkSeeDetails: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxSimpleSalesReportTemplate',
  },
)

export const ClickMaxEmptySalesReportTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-empty-sales-report-template'),
    model: Type.Object({
      firstTwoLettersProductName: Type.String(),
      productName: Type.String(),
      linkAccessPlataform: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxEmptySalesReportTemplate',
  },
)

export const ClickMaxAccessTokenTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-access-token-template'),
    model: Type.Object({
      tokenCode: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxAccessTokenTemplate',
  },
)

export const ClickMaxPurchaseRefundTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-purchase-refund-template'),
    model: Type.Object({
      productName: Type.String(),
      transactionId: Uuid,
      purchaseDate: Type.String(),
      accessMonths: Type.Number(),
      subtotal: Type.String(),
      discount: Type.String(),
      total: Type.String(),
      email: Type.String(),
      supportEmail: EmailSchema,
    }),
  },
  {
    $id: 'ClickMaxPurchaseRefundTemplate',
  },
)

export const ClickMaxReportSubscriptionsTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-report-subscriptions'),
    model: Type.Object({}),
  },
  {
    $id: 'ClickMaxReportSubscriptionsTemplateSchema',
  },
)

export const ClickMaxReportTransactionsTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-report-transactions'),
    model: Type.Object({}),
  },
  {
    $id: 'ClickMaxReportTransactionsTemplateSchema',
  },
)

export const ClickMaxMagicLoginTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-magic-login-template'),
    model: Type.Object({
      email: EmailSchema,
      url: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxMagicLoginTemplateSchema',
  },
)

export const ClickMaxAffiliationApprovedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-product-approved-template-1'),
    model: Type.Object({
      projectName: Type.String(),
      firstTwoLettersProjectName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxAffiliationApprovedTemplate',
  },
)

export const ClickMaxAffiliationDeactivatedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-refused-product-template-1'),
    model: Type.Object({
      projectName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxAffiliationDeactivatedTemplate',
  },
)

export const ClickMaxAffiliationUnderReviewTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-product-under-review-template-1'),
    model: Type.Object({
      name: Type.String(),
      firstTwoLettersProjectName: Type.String(),
      projectName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxAffiliationUnderReviewTemplate',
  },
)

export const ClickMaxAffiliationRefusedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-refused-product-template-2'),
    model: Type.Object({
      projectName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxAffiliationRefusedTemplate',
  },
)

export const ClickMaxAffiliationRequestTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-product-under-review-template-2'),
    model: Type.Object({
      name: Type.String(),
      affiliateName: Type.String(),
      projectName: Type.String(),
      commission: Type.Number(),
      description: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxAffiliationRequestTemplate',
  },
)

export const ClickMaxAffiliationConfigApprovedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-product-approved-template-2'),
    model: Type.Object({
      projectName: Type.String(),
      firstTwoLettersProjectName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxAffiliationConfigApprovedTemplate',
  },
)

export const ClickMaxAffiliationConfigDeactivatedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-refused-product-template-3'),
    model: Type.Object({
      projectName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxAffiliationConfigDeactivatedTemplateSchema',
  },
)

export const ClickMaxAffiliationConfigUnderReviewTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-product-under-review-template-3'),
    model: Type.Object({
      name: Type.String(),
      firstTwoLettersProjectName: Type.String(),
      projectName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxAffiliationConfigUnderReviewTemplate',
  },
)

export const ClickMaxAffiliationConfigRefusedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-refused-product-template-4'),
    model: Type.Object({
      projectName: Type.String(),
      firstTwoLettersProjectName: Type.String(),
      helpCenter: Type.String(),
      termsAndPolicies: Type.String(),
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxAffiliationConfigRefusedTemplate',
  },
)

export const ClickMaxHermesWhatsAppDisconnectedTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-whatsapp-disconnected-template'),
    model: Type.Object({
      phone: TelephoneSchema,
      email: Type.String(),
    }),
  },
  {
    $id: 'ClickMaxHermesWhatsAppDisconnectedTemplateSchema',
  },
)

export const ClickMaxRenewalNotificationTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-checkout-renewal-notification'),
    model: Type.Object({
      customerName: Type.String(),
      productName: Type.String(),
      renewalLink: Type.String(),
      helpCenter: Type.String(),
      email: EmailSchema,
    }),
  },
  {
    $id: 'ClickMaxRenewalNotificationTemplate',
  },
)

export const ClickMaxValidationEmailSupportOfferSchema = Type.Object(
  {
    alias: Type.Literal('cm-validation-email-support-offer'),
    model: Type.Object({
      token: Type.String(),
      email: EmailSchema,
    }),
  },
  {
    $id: 'ClickMaxValidationEmailSupportOfferSchema',
  },
)

export const ClickMaxRenewalCreditNotificationTemplateSchema = Type.Object(
  {
    alias: Type.Literal('cm-checkout-renewal-credit-notification'),
    model: Type.Object({
      customerName: Type.String(),
      productName: Type.String(),
      helpCenter: Type.String(),
      email: EmailSchema,
    }),
  },
  {
    $id: 'ClickMaxRenewalCreditNotificationTemplate',
  },
)

export const ClickMaxTemplatesSchema = Type.Union([
  ClickMaxTokenCompleteRegistrationTemplateSchema,
  ClickMaxCanceledSubscriptionTemplateSchema,
  ClickMaxBoletoGeneratedTemplateSchema,
  ClickMaxPurchaseFilesTemplateSchema,
  ClickMaxGenericDeliveryTemplateSchema,
  ClickMaxFinalizePurchasePixTemplateSchema,
  ClickMaxPurchaseReceiptTemplateSchema,
  ClickMaxNewConquestTemplateSchema,
  ClickMaxBankAccountRegisteredTemplateSchema,
  ClickMaxTrialPeriodEndingTemplateSchema,
  ClickMaxExpiredPlanDetailsTemplateSchema,
  ClickMaxExpiredPlanTemplateSchema,
  ClickMaxProductUnderReviewTemplateSchema,
  ClickMaxProductApprovedTemplateSchema,
  ClickMaxRefusedProductTemplateSchema,
  ClickMaxTransferRequestedTemplateSchema,
  ClickMaxResetPasswordTemplateSchema,
  ClickMaxDetailedSalesReportTemplateSchema,
  ClickMaxSimpleSalesReportTemplateSchema,
  ClickMaxEmptySalesReportTemplateSchema,
  ClickMaxAccessTokenTemplateSchema,
  ClickMaxPurchaseRefundTemplateSchema,
  ClickMaxReportSubscriptionsTemplateSchema,
  ClickMaxReportTransactionsTemplateSchema,
  ClickMaxMagicLoginTemplateSchema,
  ClickMaxAffiliationApprovedTemplateSchema,
  ClickMaxAffiliationDeactivatedTemplateSchema,
  ClickMaxAffiliationUnderReviewTemplateSchema,
  ClickMaxAffiliationRefusedTemplateSchema,
  ClickMaxAffiliationRequestTemplateSchema,
  ClickMaxAffiliationConfigApprovedTemplateSchema,
  ClickMaxAffiliationConfigDeactivatedTemplateSchema,
  ClickMaxAffiliationConfigUnderReviewTemplateSchema,
  ClickMaxAffiliationConfigRefusedTemplateSchema,
  ClickMaxCheckoutFailedTemplateSchema,
  ClickMaxFinalizePurchaseCreditTemplateSchema,
  ClickMaxSubscriptionCreatedTemplateSchema,
  ClickMaxPixExpiredTemplateSchema,
  ClickMaxOverdueBoletoTemplateSchema,
  ClickMaxHermesWhatsAppDisconnectedTemplateSchema,
  ClickMaxRenewalCreditNotificationTemplateSchema,
  ClickMaxRenewalNotificationTemplateSchema,
  ClickMaxValidationEmailSupportOfferSchema,
])
