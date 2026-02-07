import cryptoRandomString from 'crypto-random-string'
import { Retrier } from '@humanwhocodes/retry'

export default function(scope) {
  const retrier = new Retrier((error) => {
    return error.message === 'token already in use'
  })

  return async function createUniqueFunnelToken() {
    return await retrier.retry(async() => {
      const token = cryptoRandomString({ length: 8, type: 'alphanumeric' })

      const isDuplicated = await scope.utils.isTokenDuplicated(token)

      if (!isDuplicated) {
        return token
      }
    })
  }
}
