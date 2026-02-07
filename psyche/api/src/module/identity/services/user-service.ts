import { catchError } from '@shared/lib/catch-errors.js'
import type { UserDao } from '../dao/user-dao.js'
import { EmailAlreadyExists, UserNotFound, WrongPassword } from '../exceptions.js'
import type {
  ChangePasswordUserModel,
  CreateUserModel,
  UpdateUserModel,
  createUserByFileModel,
} from '../models.js'
import privacyPolicy from '../views/privacy-policy.js'
import termsOfUse from '../views/terms-of-use.js'

export class UserService {
  constructor(private readonly userDao: UserDao) {}

  async getUserByEmail(email: string) {
    const [error, user] = await catchError(this.userDao.getUserByEmail(email), [UserNotFound])

    if (error) {
      throw new UserNotFound()
    }

    return user
  }

  async getUserById(id: string) {
    const [error, user] = await catchError(this.userDao.getUserById(id), [UserNotFound])

    if (error) {
      throw new UserNotFound()
    }

    return user
  }

  async createUser(body: CreateUserModel) {
    const [error] = await catchError(this.userDao.getUserByEmail(body.email), [UserNotFound])
    if (!error) {
      throw new EmailAlreadyExists()
    }

    const user = await this.userDao.createUser(body)
    return user
  }

  async createUserByFile(body: createUserByFileModel[]) {
    const [error, data] = await catchError(this.userDao.createByFile(body), [EmailAlreadyExists])

    if (error) {
      throw new EmailAlreadyExists()
    }

    return data
  }

  async updateUser(userId: string, body: UpdateUserModel) {
    const [error, user] = await catchError(this.userDao.updateUser(userId, body), [UserNotFound])

    if (error) {
      throw new UserNotFound()
    }

    return user
  }

  async deleteUser(userId: string) {
    const [error] = await catchError(this.userDao.deleteUser(userId), [UserNotFound])

    if (error) {
      throw new UserNotFound()
    }

    return true
  }

  async getTermsOfUse(): Promise<string> {
    return termsOfUse
  }

  async getPrivacyPolicy(): Promise<string> {
    return privacyPolicy
  }

  async setLogin(userId: string) {
    const [error, login] = await catchError(this.userDao.setLogin(userId), [UserNotFound])

    if (error) {
      throw new UserNotFound()
    }

    return login
  }

  async changePassword(userId: string, body: ChangePasswordUserModel) {
    const [error] = await catchError(this.userDao.changePasswordUser(userId, body), [
      UserNotFound,
      WrongPassword,
    ])

    if (error && error instanceof WrongPassword) {
      throw new WrongPassword()
    }
    if (error && error instanceof UserNotFound) {
      throw new UserNotFound()
    }

    return true
  }
}
