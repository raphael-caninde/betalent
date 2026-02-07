import type { EventHandler, H3Event } from 'h3'
import { NotAuthenticatedError } from '../errors'

export const requireAuth: EventHandler = async (event: H3Event) => {
  const sessionAuth = await auth.api.getSession({
    headers: event.headers,
  })
  if (!sessionAuth) {
    throw new NotAuthenticatedError('Not authenticated')
  }

  const { user: userAuth, ...session } = sessionAuth

  const { services } = useCoreModule()

  const { role, user } = await services.user.getById(userAuth.id)
  const isDocumentValid = await services.employee.validateDocument(user.employeeId!)

  const response = { ...session, user, role, isDocumentValid }

  event.context.auth = response
}
