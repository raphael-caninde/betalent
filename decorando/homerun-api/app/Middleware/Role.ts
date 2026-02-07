import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Roles from 'App/Enums/Roles'
import Admin from 'App/Models/Admin'
export default class Role {
  public async handle(
    { response, auth }: HttpContextContract,
    next: () => Promise<void>,
    guards: string[]
  ) {
    const user = auth.user as Admin

    const roleIds = guards.map((guard) => Roles[guard.toUpperCase()])
    let isPermitted = false
    const roles = await user?.related('roles').query()
    roles.forEach((role) => {
      if (roleIds.includes(role.id)) {
        isPermitted = true
      }
    })

    if (!isPermitted) {
      return response.unauthorized({ error: `Esta rota é restrita para ${guards.join(', ')}!` })
    }

    if (isPermitted) {
      await next()
    }
  }
}
