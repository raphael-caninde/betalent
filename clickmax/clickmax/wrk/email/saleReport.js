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
      month,
      valueTotalSales,
      valueTotalAccesses,
      percentageICV,
      linkExportCsv,
      linkSeeDetails,
    } = job.data

    return sendMail({
      template: {
        alias: 'cm-simple-sales-report-template',
        model: {
          firstTwoLettersProductName,
          productName,
          month,
          valueTotalSales,
          valueTotalAccesses,
          percentageICV,
          linkExportCsv,
          linkSeeDetails,
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
