import sendMail from './api.js'

export const cluster = false
export const config = {
  limiter: {
    max: 4,
    duration: 1000,
  },
}

export default () => {
  return async function(job) {
    const {
      email,
      productName,
      sellerName,
      sellerEmail,
      transactionId,
      purchaseDate,
      accessMonths,
      subtotal,
      discount,
      total,
    } = job.data

    return sendMail({
      template: {
        alias: 'cm-subscription-created-template',
        model: {
          productName,
          transactionId,
          purchaseDate,
          accessMonths,
          subtotal,
          discount,
          total,
          sellerName,
          sellerEmail,
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
