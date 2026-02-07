export const cluster = false
export const config = {
  limiter: {
    max: 4,
    duration: 1000,
  },
}

export default ({ mail, config }) => {
  return async function(job) {
    const { email, token, name, funnelName } = job.data

    const data = await mail.send({
      to: email,
      templateId: 13,
      params: {
        plataform: env.CLICKMAX_WORKERS_APP_URL,
        funnel: `${env.CLICKMAX_WORKERS_APP_URL}/import-funnel/${token}`,
        name,
        funnelName,
      },
    })
    return data
  }
}
