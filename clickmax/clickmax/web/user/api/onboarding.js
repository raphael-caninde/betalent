import { ClientApi } from './api'

const OnboardingApi = {
  async show (projectSlug) {
    try {
      const response = await ClientApi.get(`/projects/${projectSlug}/onboarding`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return {}
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },
}

export default OnboardingApi
