import { randomBytes } from 'node:crypto'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import type { Redis } from 'ioredis'
import { t } from 'try'
import type { PaymentsEventDispatcher } from '../events/dispatcher.js'
import { Env } from '../util/environment.js'
import type { CreateUserDto } from './models.js'

export class UsersService {
  private getDispatcher: () => PaymentsEventDispatcher

  constructor(
    private db: ClickmaxKyselyDb,
    private redis: Redis,
    getDispatcher: () => PaymentsEventDispatcher,
  ) {
    this.getDispatcher = getDispatcher
  }

  async createUser(dto: CreateUserDto, log: FastifyBaseLogger | null) {
    dto.firstName = dto.firstName.trim()
    dto.lastName = dto.lastName.trim()
    dto.email = dto.email.trim().toLowerCase()
    const password = randomBytes(24).toString('base64url')

    const [ok, error, user] = await t(
      this.db
        .insertInto('api.Users')
        .values({ ...dto, active: false, password })
        .returning(['id', 'firstName', 'lastName', 'email', 'token'])
        .executeTakeFirstOrThrow(),
    )

    if (!ok) {
      log?.error(error, 'Failed to create user')

      if (error instanceof Error && error.message.includes('duplicate key')) {
        await this.redis.del(`{clickmax-accounts}:user:${dto.id}`)
        throw httpErrors.conflict('User already exists')
      }

      throw httpErrors.badRequest()
    }

    const tokenCode = randomBytes(24).toString('base64url')
    const tokenLink = new URL('/first-access-sale', Env.VITE_USER_BASE_URL)
    tokenLink.searchParams.set('token', tokenCode)
    tokenLink.searchParams.set('email', dto.email)

    const dispatcher = this.getDispatcher()

    await Promise.all([
      dispatcher.dispatch(
        'hermes.send.template.email.v1',
        {
          to: dto.email,
          template: {
            alias: 'cm-token-complete-registration-template',
            model: {
              tokenCode,
              tokenLink: tokenLink.toString(),
              email: dto.email,
            },
          },
        },
        {
          logger: log,
          mode: 'realtime',
        },
      ),
      // Precisa do await, caso contrário fica dando erro nos testes.
      dispatcher.dispatch(
        'user.created.v1',
        {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
        {
          mode: 'realtime',
          logger: log,
        },
      ),
    ])

    return user
  }
}
