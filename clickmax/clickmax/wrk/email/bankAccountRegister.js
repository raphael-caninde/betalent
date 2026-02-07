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
    const { email, name, socialReason, cnpj } = job.data
    const formattedDocument = cnpj.length > 11
      ? cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
      : cnpj.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')

    return sendMail({
      template: {
        alias: 'cm-bank-account-registered-template',
        model: {
          name,
          socialReason,
          cnpj: formattedDocument,
          linkSeeDetails: `${env.CLICKMAX_WORKERS_APP_URL}/profile/wallet`,
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
