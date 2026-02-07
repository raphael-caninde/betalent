export const cluster = false
export const config = {
  limiter: {
    max: 4,
    duration: 1000,
  },
}

export default ({ mail }) => {
  return async function(job) {
    const { email, templateId, params } = job.data

    const data = await mail.send({
      to: email,
      templateId,
      params,
    })
    return data
  }
}
