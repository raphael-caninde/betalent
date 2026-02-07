import { ElevioApi } from '@/api'
import { proxy } from 'valtio'

const state = proxy({
  isLoading: false,
  isSuccess: false,
  category: [],
  articles: [],
})

export const elevioActions = {
  /**
   *
   * @param {{ categoryId:string }} payload
   */
  async getCategory (payload) {
    state.isSuccess = false
    state.isLoading = true

    const response = await ElevioApi.category(payload)

    state.isSuccess = true
    state.category = response

    state.isLoading = false

    return { response }
  },
  /**
   *
   * @param {{ article:string, locale:string }} payload
   */
  async getArticle (payload) {
    state.isSuccess = false
    state.isLoading = true

    const response = await ElevioApi.article(payload)

    state.isSuccess = true
    state.articles = { ...state.articles, [response.id]: response }

    state.isLoading = false

    return { response }
  }
}

export { state as elevioStore }
