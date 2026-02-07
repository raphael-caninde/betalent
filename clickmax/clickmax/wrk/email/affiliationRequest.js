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
    const { email, name, affiliateName, projectName, commission, description } = job.data

    return sendMail({
      template: {
        alias: 'cm-product-under-review-template-2',
        model: {
          name,
          affiliateName,
          projectName,
          commission,
          description,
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
