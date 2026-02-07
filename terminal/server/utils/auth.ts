import { betterAuth } from 'better-auth'
import { openAPI, bearer } from 'better-auth/plugins'
import { getDialectBetterAuth } from './config-auth'
import { templateOnesignal } from './template-onesignal'

export const auth = betterAuth({
  database: {
    dialect: getDialectBetterAuth(useRuntimeConfig().env),
    type: 'postgres',
    casing: 'snake',
  },
  user: {
    modelName: 'users',
    fields: {
      emailVerified: 'email_verified',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  },
  account: {
    modelName: 'accounts',
    fields: {
      emailVerified: 'email_verified',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      accountId: 'account_id',
      providerId: 'provider_id',
      idToken: 'id_token',
      accessToken: 'access_token',
      refreshToken: 'refresh_token',
      accessTokenExpiresAt: 'access_token_expires_at',
      refreshTokenExpiresAt: 'refresh_token_expires_at',
      userId: 'user_id',
    },
  },
  session: {
    modelName: 'sessions',
    fields: {
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      expiresAt: 'expires_at',
      userId: 'user_id',
      ipAddress: 'ip_address',
      userAgent: 'user_agent',
    },
  },
  verification: {
    modelName: 'verifications',
    fields: {
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      expiresAt: 'expires_at',
    },
  },
  appName: 'Terminal API',
  trustedOrigins: ['http://localhost:3000', 'http://0.0.0.0:3000'],
  databaseHooks: {
    user: {
      create: {
        async before(user) {
          return { data: { ...user, email: user?.email?.toLowerCase() } }
        },
      },
      update: {
        async before(user) {
          return { data: { ...user, email: user?.email?.toLowerCase() } }
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    maxPasswordLength: 50,
    async sendResetPassword(data) {
      const { services } = useCoreModule()
      services.emailService.sendEmail({
        emails: [data.user.email],
        subject: 'Redefina sua senha',
        templateId: templateOnesignal.passwordReset,
        customData: {
          url: data.url,
        },
      })
    },
  },
  plugins: [bearer(), openAPI({ path: '/docs' })],
})
