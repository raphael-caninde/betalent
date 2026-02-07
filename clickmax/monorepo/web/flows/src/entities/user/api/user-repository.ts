import { setSentryUser } from '@clickmax/sentry-web'
import { temisRepository } from '@/shared/api/temis-repository'

export const userRepository = {
  getUser: async () => {
    const data = await temisRepository.getProfile()
    setSentryUser(data.profile)
    return data
  },
}
