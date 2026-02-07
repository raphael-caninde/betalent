import { type NavigationGuardWithThis } from 'vue-router'

import { eunsureUserData } from '../model/hooks/use-get-me'

export const requiresAuth: NavigationGuardWithThis<undefined> = async (to, from, next) => {
  if (!to.meta.requiresAuth) return next()
  const token = localStorage.getItem('token')
  if (!token) return next('/login')
  try {
    await eunsureUserData()
    next()
  } catch {
    return next('/login')
  }
}

export const redirectIfIsAuthenticated: NavigationGuardWithThis<undefined> = async (
  to,
  _,
  next
) => {
  const token = localStorage.getItem('token')
  if (!to.meta.redirectIfIsAuthenticated || !token) return next()
  try {
    const user = await eunsureUserData()
    if (user) return next('/')
  } catch (error) {
    next()
  }
}

export const redirectIfIsNotAuthorized: NavigationGuardWithThis<undefined> = async (
  to,
  _,
  next
) => {
  if (!to.meta.redirectIfIsNotAuthorized) return next()
  const hasPermission = true
  if (!hasPermission) {
    return next('/')
  }
  next()
}
