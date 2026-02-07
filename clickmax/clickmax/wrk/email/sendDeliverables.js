import { format } from 'date-fns'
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
    const { email, name, productName, imgProduct, descriptionProduct, purchaseDate } = job.data

    return sendMail({
      template: {
        alias: 'cm-purchase-files-template',
        model: {
          name,
          imgProduct,
          productName,
          descriptionProduct,
          accessLink: env.CLICKMAX_DELIVERABLES_URL,
          purchaseDate: format(purchaseDate, 'HH:mm dd/MM/yyyy'),
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
