import type { User } from '../app/core/models/user-model'

export const checkDocExpiryAbility = defineAbility((user: User, isDocumentValid: boolean) => {
  if (!isDocumentValid) {
    return deny({
      statusCode: 403,
      message: 'O documento do funcionário está expirado.',
    })
  }
  return allow()
})
