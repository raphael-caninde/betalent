import { createHmac, randomBytes } from 'node:crypto'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { httpErrors } from '@fastify/sensible'
import bcrypt from 'bcrypt'
import type { FastifyBaseLogger } from 'fastify'
import { jsonObjectFrom } from 'kysely/helpers/postgres'
import type { TemisDispatcher } from '../events/plugin.js'
import { definedInProd } from '../util/assert.js'
import { Env } from '../util/environment.js'
import { isValidExportLeadCsvDetailedEmail, isValidTrustedEmail } from '../util/trusted-email.js'
import {
  BCRYPT_SALT_ROUNDS,
  PASSWORD_RESET_EXPIRY_MINUTES,
  PASSWORD_RESET_MAX_TRIES,
} from './constants.js'
import type {
  ChangePasswordSchema,
  GetProfileResponseSchema,
  LoginSchema,
  ResetPasswordSchema,
  VerifyCodeSchema,
  VerifyTokenSchema,
} from './models.js'
import type { PlanService } from './plans.js'

export class AuthService {
  constructor(
    private readonly db: ClickmaxKyselyDb,
    private readonly planService: PlanService,
    private readonly dispatcher = definedInProd<TemisDispatcher>('dispatcher'),
  ) {}

  async getProfile(userId: string): Promise<GetProfileResponseSchema> {
    const [access, { password, token, code, ...fullUser }] = await Promise.all([
      this.planService.generateAccessData(userId),
      this.db
        .selectFrom('api.Users')
        .leftJoin('api.UserInfos', 'api.UserInfos.ownerId', 'api.Users.id')
        .leftJoin('api.Addresses', 'api.Addresses.userId', 'api.Users.id')
        .selectAll('api.Users')
        .selectAll('api.UserInfos')
        .selectAll('api.Addresses')
        .select('api.Users.id')
        .select((eb) => [
          // Projeto uxAssociatesProject
          jsonObjectFrom(
            eb
              .selectFrom('api.Projects')
              .select(['api.Projects.id', 'api.Projects.slug'])
              .where('api.Projects.ownerId', '=', userId)
              .where('api.Projects.isImported', '=', true)
              .where('api.Projects.deletedAt', 'is', null)
              .orderBy('api.Projects.createdAt', 'desc')
              .limit(1),
          ).as('uxAssociatesProject'),

          // Projeto default
          jsonObjectFrom(
            eb
              .selectFrom('api.Projects')
              .select(['api.Projects.id', 'api.Projects.slug'])
              .where('api.Projects.deletedAt', 'is', null)
              .where('api.Projects.ownerId', '=', userId)
              .where('api.Projects.isDefault', '=', true)
              .limit(1),
          ).as('defaultProject'),

          // Subscription
          jsonObjectFrom(
            eb
              .selectFrom('payments.PlansSubscriptionChanges')
              .selectAll('payments.PlansSubscriptionChanges')
              .where('ownerId', '=', userId)
              .limit(1),
          ).as('onGoingPlansSubscriptionChanges'),
        ])
        .where('api.Users.id', '=', userId)
        .executeTakeFirstOrThrow(),
    ])

    this.db.fixInnerSnakeCase(fullUser, 'uxAssociatesProject')
    this.db.fixInnerSnakeCase(fullUser, 'defaultProject')
    this.db.fixInnerSnakeCase(fullUser, 'onGoingPlansSubscriptionChanges')

    const hmac = createHmac('sha256', Env.CLICKMAX_API_ELEVIO_SECRET)
    hmac.update(fullUser.email)
    const hash = hmac.digest('hex')

    return {
      access,
      onGoingPlansSubscriptionChanges: fullUser.onGoingPlansSubscriptionChanges ?? undefined,
      profile: {
        ...fullUser,
        hash,
        uxAssociatesProject: fullUser.uxAssociatesProject || undefined,
        defaultProject: fullUser.defaultProject || undefined,
        // TODO: remove this once we have a proper flags system
        flags: {
          // TODO: improve configs system types
          // valores default que nao estao como default no banco
          conditionalFlowEnabled: true,
          productEnabled: true,
          coproductEnabled: true,
          crmEnabled: true,
          isViewModalVideoClickmax: true,
          // sobrescrevemos caso exista no banco
          ...(fullUser.configs || {}),

          workflowEnabled: isValidTrustedEmail(fullUser.email),
          exportLeadCsvDetailedEnabled: isValidExportLeadCsvDetailedEmail(fullUser.email),
        },
      },
    }
  }

  async login(credentials: LoginSchema, ipAddress: string, userAgent: string | undefined) {
    const user = await this.db
      .selectFrom('api.Users')
      .selectAll()
      .where('active', '=', true)
      .where('email', '=', credentials.email)
      .executeTakeFirstOrThrow(() => httpErrors.forbidden('BAD_CREDENTIALS'))

    if (!(await bcrypt.compare(credentials.password, user.password))) {
      throw httpErrors.forbidden('BAD_CREDENTIALS')
    }

    await this.db
      .insertInto('api.UserSessions')
      .values({
        userId: user.id,
        ipAddress,
        userAgent,
        loginAt: new Date(),
      })
      .execute()

    return user
  }

  async sendRedefinitionPassword(email: string, log: FastifyBaseLogger | null) {
    // Gera um código de 6 dígitos
    const num = randomBytes(4).readUInt32BE(0) % 1000000
    const code = String(num).padStart(6, '0')

    const currentTime = new Date()
    const thirtyMinutes = PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000
    const expirationTime = new Date(currentTime.getTime() + thirtyMinutes)

    const codeJson = {
      code,
      tries: 0,
      expirationTime,
    }

    await this.db
      .updateTable('api.Users')
      .set({ code: codeJson })
      .where('email', '=', email)
      .executeTakeFirstOrThrow()

    // O e-mail só é enviado se o update for bem-sucedido,
    // garantindo que o usuário com o e-mail informado realmente existe.
    void this.dispatcher?.dispatch(
      'hermes.send.template.email.v1',
      {
        to: email,
        template: {
          alias: 'cm-reset-password-template',
          model: {
            code,
            email,
            helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
          },
        },
      },
      { logger: log, mode: 'realtime' },
    )

    return true
  }

  async verifyCode({ email, code }: VerifyCodeSchema) {
    const user = await this.db
      .selectFrom('api.Users')
      .select(['code', 'id'])
      .where('email', '=', email)
      .executeTakeFirstOrThrow()

    const codeJson = user.code
    if (!codeJson) throw httpErrors.badRequest()

    const currentTime = new Date()

    if (
      new Date(codeJson.expirationTime) <= currentTime ||
      codeJson.tries >= PASSWORD_RESET_MAX_TRIES
    ) {
      throw httpErrors.badRequest()
    }

    if (codeJson.code !== code) {
      codeJson.tries++

      await this.db
        .updateTable('api.Users')
        .set({ code: codeJson })
        .where('id', '=', user.id)
        .execute()

      throw httpErrors.badRequest()
    }

    return user
  }

  /**
   * Verifica token de `Primeiro acesso` do usuário.
   */
  async verifyToken({ email, token }: VerifyTokenSchema) {
    // Diferente do token não está válido. Se o usuário em si sequer existir
    // no database, a condição de render no frontend é direcionando ao suporte.
    const user = await this.db
      .selectFrom('api.Users')
      .select(['id'])
      .where('token', '=', token)
      .where('email', '=', email)
      .executeTakeFirstOrThrow(() => httpErrors.forbidden())

    return user
  }

  async changePassword(userId: string, { password, oldPassword }: ChangePasswordSchema) {
    const user = await this.db
      .selectFrom('api.Users')
      .select(['id', 'password'])
      .where('id', '=', userId)
      .executeTakeFirstOrThrow()

    const isMatch = await bcrypt.compare(oldPassword, user.password)
    if (!isMatch) {
      throw httpErrors.unauthorized()
    }

    await this.updateUserPassword(user.id, password)

    return true
  }

  async resetPassword(dto: ResetPasswordSchema) {
    const user =
      'token' in dto
        ? await this.verifyToken({ token: dto.token, email: dto.email })
        : await this.verifyCode({ code: dto.code, email: dto.email })

    await this.updateUserPassword(user.id, dto.newPassword)

    return true
  }

  private async updateUserPassword(userId: string, newPassword: string) {
    await this.db
      .updateTable('api.Users')
      .set({
        password: await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS),
        code: null,
        token: null,
        active: true,
      })
      .where('id', '=', userId)
      .execute()
  }

  async loginAdmin(email: string) {
    const user = await this.db
      .selectFrom('api.Users')
      .where('active', '=', true)
      .where('email', '=', email)
      .selectAll()
      .executeTakeFirstOrThrow()

    return {
      user,
    }
  }
}
