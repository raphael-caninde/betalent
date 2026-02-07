import { proxy } from 'valtio'
import type { Domain } from '@/services/domains/domains-contracts'
import type { Project } from '@/services/projects/projects-contract'

interface ShareFunnelState {
  token?: string
  error?: string
  import: {
    project?: Project
    domain?: Domain
    isNewProject?: boolean
    projectName?: string
  }

  generate: {
    name: string
  }
}

const state = proxy<ShareFunnelState>({
  token: '',

  import: {
    project: undefined,
    domain: undefined,
    isNewProject: false,
    projectName: '',
  },

  generate: {
    name: '',
  },
})

export const shareWorkflowActions = {
  setName: (name: string) => {
    state.generate.name = name
  },

  setToken: (token: string) => {
    state.token = token
  },

  setProject: ({
    project,
    isNewProject = false,
  }: {
    project?: Project
    isNewProject?: boolean
  }) => {
    state.import.project = project
    state.import.isNewProject = isNewProject

    if (!isNewProject) {
      state.import.projectName = undefined
    }
  },

  setProjectName: (name: string) => {
    state.import.projectName = name
  },

  setDomain: (domain: Domain) => {
    state.import.domain = domain
  },

  setError: (error: string) => {
    state.error = error
  },

  clear: () => {
    state.import.project = undefined
    state.import.domain = undefined
    state.import.isNewProject = false
    state.import.projectName = undefined
  },
}

export { state as shareWorkflowStore }
