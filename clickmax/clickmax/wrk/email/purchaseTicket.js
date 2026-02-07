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
    const { email, productName, expirationDate, code, linkSeeBoleto, supportEmail } = job.data

    return sendMail({
      template: {
        alias: 'cm-boleto-generated-template',
        model: {
          productName,
          expirationDate,
          code,
          linkSeeBoleto,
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
