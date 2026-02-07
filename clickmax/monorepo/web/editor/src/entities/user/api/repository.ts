import { setSentryUser } from '@clickmax/sentry-web'
import type { GetProfile2xx } from '@clickmax/temis-sdk'
import { temisRepository } from '@/shared/api/temis-repository'

export interface UserRepository {
  getProfile(): Promise<GetProfile2xx>
}

export class UserRepositoryImpl implements UserRepository {
  async getProfile() {
    const data = await temisRepository.getProfile()
    setSentryUser(data.profile)
    return data
  }
}
