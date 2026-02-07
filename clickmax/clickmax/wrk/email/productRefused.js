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
    const { email, productName, refusedReason } = job.data

    return sendMail({
      template: {
        alias: 'cm-refused-product-template-with-reason',
        model: {
          productName,
          firstTwoLettersProductName: productName.slice(0, 2),
          helpCenter: 'https://clickmax.elevio.help/',
          termsAndPolicies: `${env.CLICKMAX_WORKERS_APP_URL}#terms`,
          email,
          refusedReason: refusedReason.join(', '),
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
