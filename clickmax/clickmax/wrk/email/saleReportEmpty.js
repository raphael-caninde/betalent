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
      firstTwoLettersProductName,
      productName,
      linkAccessPlataform,
    } = job.data

    return sendMail({
      template: {
        alias: 'cm-empty-sales-report-template',
        model: {
          firstTwoLettersProductName,
          productName,
          linkAccessPlataform,
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
