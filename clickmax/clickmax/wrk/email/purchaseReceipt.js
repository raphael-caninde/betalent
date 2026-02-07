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
    const { email, productName, transactionId, purchaseDate, accessMonths, subtotal, discount, total, supportEmail } = job.data

    return sendMail({
      template: {
        alias: 'cm-purchase-receipt-template',
        model: {
          productName,
          transactionId,
          purchaseDate,
          accessMonths: accessMonths > 1 ? accessMonths : null,
          subtotal,
          discount,
          total: total || subtotal - discount,
          email,
          supportEmail,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
