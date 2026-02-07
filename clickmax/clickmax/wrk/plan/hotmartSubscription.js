import api from '../util/api.js'
export const cluster = false

export default () => {
  return async function({ data }) {
    const url = env.CLICKMAX_PAYMENTS_API_URL.replace(/\/$/, '')
    return await api({
      url: `${url}/checkout/internal`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [env.CLICKMAX_INTERNAL_HEADER]: env.CLICKMAX_INTERNAL_SECRET,
        [env.CLICKMAX_INTERNAL_HEADER_OID]: data.ownerId,
      },
      payload: {
        ...data,
        document: data.document || '99999999999',
        platform: 'hotmart',
      },
    })
  }
}
