import { setSentryUser } from '@clickmax/sentry-web'
import { temisRepository } from './temis-repository'

// TODO: Duplicado - Verificar se é possível remover de entities e usar o do shared

export const userRepository = {
  getProfile: async () => {
    const data = await temisRepository.getProfile()
    setSentryUser(data.profile)
    return data
  },
}
