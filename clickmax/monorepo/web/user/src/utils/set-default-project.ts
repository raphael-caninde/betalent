import { currentProjectActions } from '@/store/ducks/project'

export const setDefaultProject = (slug = '', id = '') => {
  currentProjectActions.setProject({ slug, id })
}
