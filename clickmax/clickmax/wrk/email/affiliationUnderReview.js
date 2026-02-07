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
    const { email, name, projectName } = job.data

    return sendMail({
      template: {
        alias: 'cm-product-under-review-template-1',
        model: {
          name,
          projectName,
          firstTwoLettersProjectName: projectName.slice(0, 2),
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
