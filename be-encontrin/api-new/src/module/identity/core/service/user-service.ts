import type { ExternalAuthDao } from '@module/identity/infra/dao/external-auth-dao.js'
import type { User } from '@shared/database/types.js'
import bcrypt from 'bcrypt'
import type { Insertable, Updateable } from 'kysely'
import type { UserDao } from '../../infra/dao/user-dao.js'
import { NoMinimumAgeException } from '../exception/no-minimum-age-exception.js'
import { checkIfHasMinimumAge } from '../helper/check-age.js'

export class UserService {
  constructor(
    private userDao: UserDao,
    private externalAuthDao: ExternalAuthDao,
  ) {}

  async create(input: Insertable<User> & { provider?: string }) {
    const hasMinimumAge = checkIfHasMinimumAge(new Date(input.birthDate))
    if (!hasMinimumAge) {
      throw new NoMinimumAgeException()
    }
    if (input.password) {
      const hashedPassword = await bcrypt.hash(input.password, 10)
      input.password = hashedPassword
    }
    const user = await this.userDao.create(input)
    if (input.provider) {
      const externalAuth = await this.externalAuthDao.findByEmail(input.email)
      if (!externalAuth) {
        await this.externalAuthDao.create({
          provider: input.provider,
          userId: user.id,
          email: input.email,
          rawData: {},
        })
      } else {
        await this.externalAuthDao.link(externalAuth.id, user.id)
      }
    }
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      gender: user.gender,
      profilePicture: user.profilePicture,
      birthDate: user.birthDate,
      username: user.username,
      bio: user.bio,
    }
  }

  async update(id: string, input: Updateable<User>) {
    if (input.birthDate) {
      const hasMinimumAge = checkIfHasMinimumAge(new Date(input.birthDate))
      if (!hasMinimumAge) {
        throw new NoMinimumAgeException()
      }
    }
    if (input.password) {
      const hashedPassword = await bcrypt.hash(input.password, 10)
      input.password = hashedPassword
    }
    const user = await this.userDao.update(id, input)
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      gender: user.gender,
      profilePicture: user.profilePicture,
      birthDate: user.birthDate,
      username: user.username,
      bio: user.bio,
      oneSignalId: user.oneSignalId,
    }
  }

  async delete(id: string) {
    return this.userDao.delete(id)
  }
}
