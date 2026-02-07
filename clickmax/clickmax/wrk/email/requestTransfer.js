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
    const { email, value } = job.data

    return sendMail({
      template: {
        alias: 'cm-transfer-requested-template',
        model: {
          value,
          linkHowCreateSalesFunnel: 'https://clickmax.elevio.help/pt-br/articles/47-como-criar-um-funil-do-zero',
          helpCenter: 'https://clickmax.elevio.help/',
          termsAndPolicies: `${env.CLICKMAX_WORKERS_APP_URL}#terms`,
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
