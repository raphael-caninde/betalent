import { ClientApi } from './api'

const CoursesApi = {
  async show (code) {
    try {
      const response = await ClientApi.get(`/courses/${code}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },
}

export default CoursesApi
