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
    const { email, code } = job.data

    return sendMail({
      template: {
        alias: 'cm-reset-password-template',
        model: {
          code,
          helpCenter: 'https://clickmax.elevio.help/',
          linkResetPassword: env.CLICKMAX_WORKERS_APP_URL,
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
