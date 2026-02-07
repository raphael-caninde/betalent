import { navigateTo } from '#app'

import type { GetWorkspacesResponse } from '~/types/workspace'

const EXCLUDE = ['/entrar', '/selecione-terminal']

export default defineNuxtRouteMiddleware(async (to) => {
  if (EXCLUDE.some((p) => to.path.startsWith(p))) return

  const slugWorkspace = to.params.workspace as string | undefined

  if (!slugWorkspace || slugWorkspace === 'undefined') {
    return navigateTo('/selecione-terminal', { replace: true })
  }

  try {
    const headers = useRequestHeaders(['cookie'])

    const { data } = await $fetch<GetWorkspacesResponse>('/api/users/workspaces', { headers })

    const isValid = data.some((workspace) => workspace.slug === slugWorkspace)

    if (!isValid) {
      return navigateTo('/selecione-terminal', { replace: true })
    }

    return
  } catch (error) {
    console.error('Erro ao validar o terminal:', error)
    return navigateTo('/selecione-terminal', { replace: true })
  }
})
