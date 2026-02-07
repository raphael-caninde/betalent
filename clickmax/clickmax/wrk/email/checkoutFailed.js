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
      purchaseDate,
      paymentType,
      total,
      linkCheckout,
    } = job.data

    return sendMail({
      template: {
        alias: 'cm-checkout-failed-template',
        model: {
          productName,
          purchaseDate,
          paymentType,
          total,
          helpCenter: 'https://clickmax.elevio.help/',
          email,
          linkCheckout,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
