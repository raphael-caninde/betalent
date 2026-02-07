import { setUser } from '@sentry/react'

// backend alternative version in @clickmax/auth
export function setSentryUser(user: {
  id: string
  firstName?: string
  name?: string
  email?: string
  template?: boolean
  admin?: boolean
}) {
  setUser({
    id: user.id,
    email: user.email,
    username: user.name || user.firstName,
    roles:
      user.admin && user.template
        ? ['admin', 'template']
        : user.admin
          ? ['admin']
          : user.template
            ? ['template']
            : undefined,
  })
}
