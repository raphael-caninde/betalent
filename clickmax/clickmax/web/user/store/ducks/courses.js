import { CoursesApi } from '@/api'
import { proxy } from 'valtio'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  show: {
    isLoading: false,
    firstLoading: true,
    data: [],
  },
  edit: {
    platformEdited: false,
  },
})

export const coursesActions = {
  async show (code) {
    state.show.isLoading = true

    const response = await CoursesApi.show(code)

    state.show.data = response

    state.show.isLoading = false
    state.show.firstLoading = false
  },

  setPlatformEdited: (status = true) => {
    state.edit.platformEdited = status
  },
}

export { state as coursesStore }
