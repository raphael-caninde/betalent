import sendMail from './api.js'
import cryptoRandomString from 'crypto-random-string'

export const cluster = false
export const config = {
  limiter: {
    max: 4,
    duration: 1000,
  },
}

export default ({ Query, redis }) => {
  return async function(job) {
    const { email } = job.data

    const ONE_DAY = 60 * 60 * 24

    const token = cryptoRandomString({ length: 32, type: 'hex' })

    const [user] = await new Query({ tableName: 'Users' })
      .select(
        'id',
        'first_name',
        'last_name',
        'email',
        'active',
        'created_at',
        'updated_at',
        'image_url',
        'template',
        'phone',
        'imported',
        'invited',
        'admin',
      )
      .where('email', email)
      .fetch()
      .run()

    await redis.set(
      `{clickmax-accounts}:magic-login:${token}`,
      JSON.stringify(user),
      'EX',
      ONE_DAY,
    )

    return sendMail({
      template: {
        alias: 'cm-magic-login-template',
        model: {
          url: `${env.CLICKMAX_WORKERS_APP_URL}/magic-login?token=${token}&redirect=welcome`,
          email,
        },
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: email,
      messageStream: 'outbound',
    })
  }
}
