import api from '../util/api.js'

export const cluster = false

export default () => {
  return async function({ data: { status, payload } }) {
    if (['active', 'paid'].includes(status)) {
      return await api({
        url: `${env.OUTSIDER_API_URL}/clickmax/webhook/subscribe`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': env.OUTSIDER_TOKEN,
        },
        payload,
      })
    }

    if (status === 'canceled') {
      return await api({
        url: `${env.OUTSIDER_API_URL}/clickmax/webhook/cancel`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': env.OUTSIDER_TOKEN,
        },
        payload: {
          id: payload.id,
        },
      })
    }
  }
}
