import { queryParams } from '@/utils/queryParams'
import { ClientApi } from './api'

const LeadsApi = {
  /**
   *
   * @param {{page:string,perPage:string,column:string,order:string}} payload

   *
   */
  async listAll ({ page = 1, perPage = 10, column, order, projectId }) {
    try {
      const queryParamsObj = {
        page,
        perPage,
        column,
        order,
        projectId,
      }

      const response = await ClientApi.get(`/leads?${queryParams(queryParamsObj)}`)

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
  async getLeadsFilters () {
    try {
      const response = await ClientApi.get('/leads/filters')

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

export default LeadsApi
