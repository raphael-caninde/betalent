export const cluster = false
export const config = {
  limiter: {
    max: 4,
    duration: 1000,
  },
}

export default ({ mail, config }) => {
  return async function(job) {
    const { email, name } = job.data

    const data = await mail.send({
      to: email,
      templateId: 12,
      params: {
        name,
        platform: env.CLICKMAX_WORKERS_APP_URL,
        faq: `${env.CLICKMAX_WORKERS_APP_URL}/help`,
      },
    })
    return data
  }
}
