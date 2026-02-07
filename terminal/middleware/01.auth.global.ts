import { authClient } from '~/lib/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  const { data: session } = await authClient.useSession(useFetch)
  const nuxtApp = useNuxtApp()
  if (nuxtApp.payload.error) {
    return
  }

  if (!session.value && to.path !== '/entrar') {
    return navigateTo('/entrar')
  }
})
