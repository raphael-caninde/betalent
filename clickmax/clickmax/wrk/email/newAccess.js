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
    const { email, token } = job.data

    return sendMail({
      template: {
        alias: 'cm-token-complete-registration-template',
        model: {
          tokenCode: token,
          tokenLink: `${env.CLICKMAX_WORKERS_APP_URL_V2}/first-access-sale?token=${token}&email=${encodeURIComponent(email)}`,
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
