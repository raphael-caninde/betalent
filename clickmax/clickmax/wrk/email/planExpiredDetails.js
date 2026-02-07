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
    const { email, deadlineDate } = job.data

    return sendMail({
      template: {
        alias: 'cm-expired-plan-details-template',
        model: {
          deadlineDate,
          renewPlanLink: `${env.CLICKMAX_WORKERS_APP_URL}/plans`,
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
