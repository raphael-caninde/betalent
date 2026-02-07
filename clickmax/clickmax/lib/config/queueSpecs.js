export default {
  domain: {
    checkStatus: true,
    propagated: true,
    resellerclub: true,
    resellersubdomain: true,
  },
  email: {
    affiliationApproved: true,
    affiliationConfigApproved: true,
    affiliationConfigDeactivated: true,
    affiliationConfigRefused: true,
    affiliationConfigUnderReview: true,
    affiliationDeactivated: true,
    affiliationRefused: true,
    affiliationRequest: true,
    affiliationUnderReview: true,
    bankAccountRegister: true,
    checkoutFailed: true,
    deliverablesAccess: true,
    faqMail: true,
    magicLogin: true,
    newAccess: true,
    newConquest: true,
    overdueBoleto: true,
    pixExpired: true,
    planExpired: true,
    planExpiredDetails: true,
    productApproved: true,
    productRefused: true,
    productUnderReview: true,
    purchaseCredit: true,
    purchasePix: true,
    purchaseReceipt: true,
    purchaseRefund: true,
    purchaseTicket: true,
    renewalNotification: true,
    renewalNotificationCredit: true,
    requestTransfer: true,
    resetPassword: true,
    saleReport: true,
    saleReportDetails: true,
    saleReportEmpty: true,
    send: true,
    sendDeliverables: true,
    sendFunnel: true,
    sendSubscriptionsReport: true,
    sendTransactionsReport: true,
    subscriptionCreated: true,
    trialEnding: true,
  },
  scripts: {
    pageRepublish: true,
  },
  page: {
    publish: true,
    publishScreenshot: true,
    publishToS3: true,
    publishV2: true,
  },
  plan: {
    checkStatus: true,
    hotmartSubscription: true,
    tictoSubscription: true,
    outsiderSubscription: true,
    stripeSubscription: true,
    tmbSubscription: true,
  },
  sale: {
    store: true,
  },
  webhook: {
    domainWebhookProcess: true,
    eduzzIngest: true,
    hotmartIngest: true,
    kiwifyIngest: true,
    monetizzeIngest: true,
    outgoingIngest: true,
    outgoingProcess: true,
    pagarmeIngest: true,
    perfectpayIngest: true,
    tictoIngest: true,
    vunelIngest: true,
    manychatIngest: true,
    yampiIngest: true,
    stripeIngest: true,
    activecampaignIngest: true,
    vstageIngest: true,
    webinarkitIngest: true,
    tmbIngest: true,
  },
}

export const pagePublishConfig = {
  removeOnComplete: 500,
}

export const tictoSubscriptionConfig = {
  removeOnComplete: 250000,
}

export const hotmartSubscriptionConfig = {
  removeOnComplete: 250000,
}

export const stripeSubscriptionConfig = {
  removeOnComplete: 250000,
}

export const tmbSubscriptionConfig = {
  removeOnComplete: 250000,
}
