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
      productName,
      linkCheckout,
      email,
      expirationDate,
    } = job.data

    return sendMail({
      template: {
        alias: 'cm-checkout-overdue-boleto',
        model: {
          productName,
          linkCheckout,
          expirationDate,
          helpCenter: 'https://clickmax.elevio.help/',
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
