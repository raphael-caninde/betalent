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
    const { email, productName, supportEmail, transactionId, purchaseDate, subtotal, discount, total } = job.data

    return sendMail({
      template: {
        alias: 'cm-finalize-purchase-credit-template',
        model: {
          productName,
          transactionId,
          purchaseDate,
          subtotal,
          discount,
          total,
          supportEmail,
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
