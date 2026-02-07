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
    const { email, productName, imgQRCode, pixCode, supportEmail, expirationDateTime } = job.data

    return sendMail({
      template: {
        alias: 'cm-finalize-purchase-pix-template',
        model: {
          productName,
          imgQRCode,
          pixCode,
          supportEmail,
          email,
          expirationDateTime,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
