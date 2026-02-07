// filepath: /home/mateus/Documents/beTalent/clickmax/clickmax/wrk/email/renewalNotification.js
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
      name,
      offerName,
      paymentMethod,
      renewalLink,
    } = job.data

    const paymentMethodText = paymentMethod === 'pix' ? 'PIX' : 'boleto'
    const subject = `Renovação do seu acesso: ${offerName}`

    return sendMail({
      template: {
        alias: 'cm-checkout-renewal-notification',
        model: {
          customerName: name,
          productName: offerName,
          paymentMethod: paymentMethodText,
          renewalLink,
          helpCenter: 'https://clickmax.elevio.help/',
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      subject,
      messageStream: 'outbound',
    })
  }
}
