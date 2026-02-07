import { BasePolicy } from '@ioc:Adonis/Addons/Bouncer'

import ForbiddenException from 'App/Exceptions/ForbiddenException'
import User from 'App/Models/User'

export default class AdminPolicy extends BasePolicy {
  public async onlyMaster(user: User) {
    const isMaster = ['master'].includes(user.role)

    if (!isMaster) {
      throw new ForbiddenException()
    }

    return true
  }

  public async masterOrSameTeam(user: User, teamId: number) {
    const isMaster = ['master'].includes(user.role)
    const sameTeam = user.teamId === teamId

    if (!(isMaster || sameTeam)) {
      throw new ForbiddenException()
    }

    return true
  }

  public async masterOrTeamAdmin(user: User, teamId: number) {
    const isMaster = ['master'].includes(user.role)
    const isAdmin = ['admin'].includes(user.role)
    const sameTeam = user.teamId === teamId

    const isTeamAdmin = isAdmin && sameTeam

    if (!(isMaster || isTeamAdmin)) {
      throw new ForbiddenException()
    }

    return true
  }
}
