import type { AppleOAuthUserFirstAccess } from '@fzkit/oauth2-apple'
import type { ExternalAuthDao } from '@module/identity/infra/dao/external-auth-dao.js'
import { sendEmail } from '@shared/lib/onesignal.js'
import bcrypt from 'bcrypt'
import type { UserDao } from '../../infra/dao/user-dao.js'

export class SessionService {
  constructor(
    private userDao: UserDao,
    private externalAuthDao: ExternalAuthDao,
  ) {}

  async authenticate(email: string, password: string) {
    const user = await this.userDao.findByEmail(email)
    if (!user) {
      return
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password || '')
    if (!isPasswordCorrect) {
      throw new Error('Invalid email or password')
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

  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  async loginWithGoogle({ email, raw }: { email: string; raw: Record<string, any> }) {
    const provider = 'google'
    const externalAuth = await this.externalAuthDao.findByEmail(email)
    const user = await this.userDao.findByEmail(email)
    if (!externalAuth) {
      await this.externalAuthDao.create({
        provider,
        userId: user?.id,
        email: email,
        rawData: raw,
      })
    }
    if (!user) {
      return null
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

  async saveFirstAppleAccess(data: AppleOAuthUserFirstAccess) {
    const user = await this.userDao.findByEmail(data.email)
    if (user) return
    const externalAuth = await this.externalAuthDao.findByEmail(data.email)
    const provider = 'apple'
    if (externalAuth && externalAuth.provider !== provider) return
    await this.externalAuthDao.createOrUpdate({
      provider,
      userId: null,
      email: data.email,
      rawData: data,
    })
  }

  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  async loginWithApple({ email, raw }: { email: string; raw: Record<string, any> }) {
    const provider = 'apple'
    const user = await this.userDao.findByEmail(email)
    const externalAuth = await this.externalAuthDao.findByEmail(email)
    if (!externalAuth) {
      await this.externalAuthDao.create({
        provider,
        userId: user?.id,
        email: email,
        rawData: raw,
      })
    }
    if (!user) {
      if (externalAuth) {
        return { rawData: externalAuth.rawData as AppleOAuthUserFirstAccess }
      }
      return null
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

  async forgotPassword(email: string) {
    const user = await this.userDao.findByEmail(email)

    if (!user) {
      return
    }

    if (
      !user.passwordResetCode ||
      !user.passwordResetCodeExpiresAt ||
      user.passwordResetCodeExpiresAt < new Date()
    ) {
      const code = Math.floor(100000 + Math.random() * 900000).toString()

      await this.userDao.update(user.id, {
        passwordResetCode: code,
        passwordResetCodeExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
      })

      await sendEmail(user.email, code)

      return
    }

    await sendEmail(user.email, user.passwordResetCode)
  }

  async verifyCode(code: string) {
    const user = await this.userDao.findByCode(code)

    if (!user) {
      throw new Error('User not found')
    }

    if (user.passwordResetCode !== code) {
      throw new Error('Invalid code')
    }

    if (user.passwordResetCodeExpiresAt && user.passwordResetCodeExpiresAt < new Date()) {
      throw new Error('Code expired')
    }
  }

  async resetPassword(code: string, password: string) {
    const user = await this.userDao.findByCode(code)

    if (!user) {
      return
    }

    if (user.passwordResetCode !== code) {
      throw new Error('Invalid code')
    }

    if (user.passwordResetCodeExpiresAt && user.passwordResetCodeExpiresAt < new Date()) {
      throw new Error('Code expired')
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await this.userDao.update(user.id, {
      password: hashedPassword,
      passwordResetCode: null,
      passwordResetCodeExpiresAt: null,
    })
  }
}
