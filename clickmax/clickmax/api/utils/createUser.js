import cryptoRandomString from 'crypto-random-string'

/**
 *
 * @param {import('fastify').FastifyInstance} scope
 * @returns
 */
export default function(scope) {
  return async function createUser({ id, firstName, lastName, email }, dispatcher) {
    const token = cryptoRandomString({ length: 32, type: 'alphanumeric' })

    try {
      const user = await scope.apiDb
        .insertInto('Users')
        .values({
          id,
          firstName: firstName.trim(),
          lastName: lastName ? lastName.trim() : firstName.trim(),
          email: email.toLowerCase(),
          active: false,
          token,
          password: cryptoRandomString({ length: 32, type: 'alphanumeric' }),
        })
        .returning(['id', 'first_name', 'last_name', 'email', 'token'])
        .executeTakeFirstOrThrow()

      await scope.queues.email.add('newAccess', {
        email: user.email,
        token: user.token,
      })

      await dispatcher.dispatch('user.created.v1', {
        id,
        firstName,
        lastName: lastName || firstName,
        email: email.toLowerCase(),
      }, {
        mode: 'realtime',
      })
    } catch (e) {
      if (
        e.message === 'duplicate key value violates unique constraint \"Users_email_key\"' ||
        e.message === 'duplicate key value violates unique constraint \"Users_pkey\"'
      ) {
        await scope.redis.del(`{clickmax-accounts}:user:${id}`)
      }
      throw new Error(`Error creating user: ${e.message}`)
    }
  }
}
