import {
  randomUUID,
} from 'node:crypto'

export default async function(scope) {
  const {
    object,
    string,
    boolean,
  } = scope.schema

  scope.post('/session', {
    handler: login,
    schema: {
      body: object({
        email: string(),
        password: string(),
      }, {
        remember: boolean(),
      }),
    },
  })

  scope.delete('/session', {
    handler: logout,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function login(req, reply) {
  const {
    email,
    password,
    remember,
  } = req.body

  const [user] = await req.server.models.User
    .query()
    .where({
      active: true,
      email,
    })
    .fetch()
    .run()

  if (!user) {
    await req.session.destroy()
    return reply.badRequest('INVALID_CREDENTIALS')
  }

  const {
    password: passwordHash,
    token,
    code,
    ...userData
  } = user

  if (!await req.server.bcrypt.compare(password, passwordHash)) {
    await req.session.destroy()
    return reply.badRequest('INVALID_CREDENTIALS')
  }

  req.session.user = userData

  if (remember) {
    req.session.cookie.maxAge = 1000 * 60 * 60 * 24 * 90
  }

  await req.server.models.UserSession.query()
    .insert({
      id: randomUUID(),
      user_id: user.id,
      ip_address: req.headers['x-forwarded-for'],
      user_agent: req.headers['user-agent'],
      login_at: new Date(),
    })
    .run()

  await reply.allowAccessOrReturn()
  await req.limitUserDevices({
    key: req.session.sessionId,
    userId: user.id,
  })

  let impersonationToken
  if (user?.email) {
    try {
      req.log.info({ email: user.email }, 'impersonating user')
      impersonationToken = await req.server.impersonate(user.email, 'openid profile email')
    } catch (err) {
      req.log.error('failed to get token from user on members')
    }
  }

  const [uxAssociatesProject] = await req.server.models.Project.findByIsImported({
    ownerId: userData.id,
  })

  const userKey = `{clickmax-accounts}:user:${userData.id}`
  const userAccess = await req.server.redis.get(userKey)
  const access = userAccess
    ? JSON.parse(userAccess).access
    : {
        legacy: true,
      }
  const isMifge = access?.features?.plan_type === 'mifge' || access?.secondaryPlansTypes?.includes('outsider')

  const response = {
    ok: true,
    user: {
      id: userData.id,
      name: `${userData.firstName} ${userData.lastName}`,
      email: userData.email,
      kyc: userData.kyc,
      isMifge,
    },
    token: req.session.sessionId,
    uxAssociatesProject: uxAssociatesProject?.slug,
    access,
  }
  if (impersonationToken) {
    req.session.user.membersToken = impersonationToken
    return reply.send({
      ...response,
      membersToken: impersonationToken,
    })
  }

  req.server.dispatcher.dispatch('members.replicated.v1', {
    firstName: userData.firstName,
    lastName: userData.lastName,
    email: userData.email,
    id: userData.id,
  }, {
    mode: 'realtime',
  })

  return reply.send(response)
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function logout(req, reply) {
  if (req.session.user) {
    await req.disconnectUserDevice({
      key: req.session.sessionId,
      userId: req.session.user.id,
    })
  }

  await req.session.destroy()

  return reply.send({
    ok: true,
  })
}
