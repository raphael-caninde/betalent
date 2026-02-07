import crypto from 'node:crypto'
import cryptoRandomString from 'crypto-random-string'
import {
  IncomingWebhook,
} from '@slack/webhook'
import { sql } from 'kysely'

export default async function(scope) {
  const {
    object,
    string,
    timestamp,
  } = scope.schema

  scope.get('/users/me', {
    handler: show,
    onRequest: [scope.authorize, scope.updateLastSeen],
  })

  scope.get('/users/reports/kyc', {
    handler: usersReportKYC,
    onRequest: scope.duplicationAuthorize,
  })

  scope.put('/users/:userId', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object({
        name: string(),
        email: string(),
        phone: string(),
      }, {
        configs: object({}),
        cpf: string(),
        country: string(),
        city: string(),
        state: string(),
        zip_code: string(),
        street: string(),
        number: string(),
        birth_date: timestamp(),
        complement: string(),
        kyc: object({}),
      }),
    },
  })

  scope.put('/users/:userId/image', {
    handler: image,
    onRequest: scope.authorize,
    schema: {
      body: object({
        mimetype: string(),
      }),
    },
  })

  scope.delete('/users/:userId/image', {
    handler: removeImage,
    onRequest: scope.authorize,
  })

  scope.post('/send-redefinition', {
    handler: redefinition,
    schema: {
      body: scope.models.User.schema(
        'email',
      ),
    },
  })

  scope.post('/verify-code', {
    handler: verify,
    schema: {
      body: scope.models.User.schema(
        'email',
      ),
    },
  })

  scope.post('/verify-token', {
    handler: token,
    schema: {
      body: scope.models.User.schema(
        'email',
        'token',
      ),
    },
  })

  scope.put('/change-password', {
    handler: change,
    onRequest: scope.authorize,
    schema: {
      body: object({
        password: string(),
        oldPassword: string(),
      }),
    },
  })

  scope.post('/reset-password', {
    handler: reset,
    onRequest: scope.authorize,
    schema: {
      body: scope.models.User.schema(
        'password',
      ),
    },
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function show(req, reply) {
  const [
    [{
      password,
      token,
      code,
      ...user
    }],
    [userInfo],
    [address],
    [uxAssociatesProject],
    defaultProject,
    onGoingPlansSubscriptionChanges,
  ] = await Promise.all([
    req.server.models.User.findById(req.session.user.id),
    req.server.models.UserInfo.findByOwner(req.session.user.id),
    req.server.models.Address.findByOwner(req.session.user.id),
    req.server.models.Project.findByIsImported({
      ownerId: req.session.user.id,
    }),
    req.server.models.Project.findOrSetDefaultProject({ ownerId: req.session.user.id }),
    req.server.utils.getOnGoingPlansSubscriptionChanges({ ownerId: req.session.user.id }),
  ])

  const hmac = crypto.createHmac('sha256', env.CLICKMAX_API_ELEVIO_SECRET)
  hmac.update(user.email)
  const hash = hmac.digest('hex')

  const userKey = `{clickmax-accounts}:user:${user.id}`
  const userAccess = await req.server.redis.get(userKey)
  const access = userAccess
    ? JSON.parse(userAccess).access
    : {
        legacy: true,
      }
  const isMifge = access?.features?.plan_type === 'mifge' || access?.secondaryPlansTypes?.includes('outsider')

  const defaultEmailValidation = /@betalent\.tech|@bemobile\.tech|@bilhon\.tech|@bilhon\.com|@clickmax\.io|@sollostech\.com|@sbtecnologia\.com/.test(user.email)
  const exportLeadCsvDetailedEnabled = /leandro@inkmustache\.com/.test(user.email)

  return reply.send({
    user: {
      ...address,
      ...user,
      hash,
      cpf: userInfo?.cpf,
      birthDate: userInfo?.birthDate,
      uxAssociatesProject: uxAssociatesProject?.slug,
      defaultProject: { id: defaultProject?.id, slug: defaultProject?.slug },
      isMifge,
      flags: {
        messagesEnabled: true,
        igamingEnabled: defaultEmailValidation,
        automationsEnabled: true,
        productEnabled: true,
        sellerEnabled: true,
        salesEnabled: defaultEmailValidation,
        crmEnabled: true,
        plansEnabled: defaultEmailValidation,
        coproductEnabled: true,
        worfklowEnabled: defaultEmailValidation,
        affiliatesEnabled: true,
        conditionalFlowEnabled: true,
        affiliatesV2Enabled: defaultEmailValidation,
        partnerEnabled: true,
        assetsEnabled: defaultEmailValidation,
        startbetEnabled: defaultEmailValidation,
        membersAreaEnabled: defaultEmailValidation,
        exportLeadCsvDetailedEnabled,
      },
    },
    access,
    onGoingPlansSubscriptionChanges,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function update(req, reply) {
  const {
    id: userId,
  } = req.session.user
  const {
    name,
    cpf,
    email,
    phone,
    country,
    city,
    state,
    birthDate,
    zipCode,
    street,
    number,
    neighborhood,
    complement,
    kyc,
    configs,
  } = req.body
  const nameParts = name.split(' ')
  const firstName = nameParts[0]
  const lastName = nameParts.slice(1).join(' ')

  const updatePayload = {
    first_name: firstName,
    last_name: lastName,
    email,
    phone,
  }
  try {
    const currentUser = await req.server.models.User.findById(userId)

    if (!currentUser) {
      throw new Error(`User with ID ${userId} not found`)
    }
    const currentEmail = currentUser[0].email

    if (currentEmail.toLowerCase() !== email.toLowerCase()) {
      await req.server.dispatcher.dispatch(
        'user.emailUpdated.v1',
        {
          id: userId,
          email: email.toLowerCase(),
        },
        { mode: 'realtime' },
      )
    }
  } catch (e) {
    req.log.error(e, `Error updating email for user: ${userId}`)
  }

  const [{
    password,
    token,
    code,
    ...user
  }] = await req.server.models.User.updateById(
    userId, {
      ...updatePayload,
      ...(kyc && {
        kyc,
      }),
      ...(configs && {
        configs,
      }),
    },
  )

  const [userInfo] = await req.server.models.UserInfo.findByOwner(userId)

  let cpfUser
  if (userInfo) {
    [{
      cpf: cpfUser,
    }] = await req.server.models.UserInfo.updateByOwner(
      userId, {
        cpf,
        birth_date: birthDate,
      },
    )
  } else {
    ({
      cpf: cpfUser,
    } = await req.server.models.UserInfo.create({
      userId,
      cpf,
      birthDate,
    }))
  }

  const address = await req.server.models.Address.createOrUpdate(
    userId, {
      country,
      city,
      state,
      zipCode,
      street,
      number,
      neighborhood,
      complement,
    },
  )

  req.session.user = {
    ...req.session.user,
    ...user,
  }

  return reply.send({
    user: {
      ...address,
      ...user,
      birthDate,
      cpfUser,
    },
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function change(req, reply) {
  const {
    id: userId,
  } = req.session.user
  const {
    oldPassword,
    password,
  } = req.body

  const [user] = await req.server.models.User
    .query()
    .select('password')
    .where({
      id: userId,
    })
    .fetch()
    .run()

  if (password) {
    if (await req.server.bcrypt.compare(oldPassword, user.password)) {
      await req.server.models.User
        .query()
        .where({
          id: userId,
        })
        .update({
          password: await req.server.bcrypt.hash(password),
          code: null,
          token: null,
        })
        .run()
    } else {
      return reply.badRequest('INVALID_CREDENTIALS')
    }
  }
  return reply.send({
    ok: true,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function verify(req, reply) {
  const {
    email,
    code,
  } = req.body

  const [fullUser] = await req.server.models.User
    .query()
    .returning('code')
    .where({
      email,
    })
    .fetch()
    .run()

  const codeJson = typeof fullUser.code === 'object'
    ? fullUser.code
    : JSON.parse(fullUser.code)
  const currentTime = new Date()

  if (
    codeJson.expirationTime <= currentTime ||
    codeJson.tries >= 3
  ) {
    return reply.badRequest('Reset code has expired.')
  } else if (codeJson.code.toString() !== code.toString()) {
    codeJson.tries += 1
    await req.server.models.User
      .query()
      .where({
        email,
      })
      .update({
        code: JSON.stringify(codeJson),
      })
      .run()
    return reply.badRequest('Incorrect reset code.')
  }

  const {
    password,
    token,
    code: _code,
    ...user
  } = fullUser

  req.session.user = user

  return reply.send({
    ok: true,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function token(req, reply) {
  const {
    email,
    token,
  } = req.body

  /**
   * Diferente do token não está válido. Se o usuário em si sequer existir
   * no database, a condição de render no frontend é direcionando ao suporte.
   */
  const [userExistWithEmail] = await req.server.models.User.query()
    .where({
      email,
    })
    .fetch()
    .run()

  if (!userExistWithEmail) {
    return reply.status(404).send({
      error: true,
      code: 'USER_NOT_EXIST',
    })
  }

  const [fullUser] = await req.server.models.User.query()
    .where({
      email,
      token,
    })
    .fetch()
    .run()

  if (!fullUser) {
    return reply.status(404).send({
      error: true,
      code: 'TOKEN_INVALID',
    })
  }

  const {
    password,
    token: _token,
    code,
    ...user
  } = fullUser

  req.session.user = user

  return reply.send({
    ok: true,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function reset(req, reply) {
  const {
    id: userId,
  } = req.session.user
  const {
    password,
  } = req.body
  const newPasswordEncrypted = await req.server.bcrypt.hash(password)

  await req.server.models.User
    .query()
    .where({
      id: userId,
    })
    .update({
      password: newPasswordEncrypted,
      code: null,
      token: null,
      active: true,
    })
    .run()

  return reply.send({
    ok: true,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function redefinition(req, reply) {
  const {
    email,
  } = req.body

  const code = cryptoRandomString({
    length: 6,
    type: 'numeric',
  })

  const currentTime = new Date()
  const thirtyMinutes = 30 * 60 * 1000
  const expirationTime = new Date(currentTime.getTime() + thirtyMinutes)

  const codeJson = {
    code,
    tries: 0,
    expirationTime,
  }

  const [user] = await req.server.models.User
    .query()
    .returning(
      'id',
      'first_name',
      'last_name',
      'email',
      'phone',
      'created_at',
      'updated_at',
    )
    .where('email', email)
    .update({
      code: JSON.stringify(codeJson),
    })
    .run()

  if (!user) {
    return reply.notFound('email')
  }

  await req.server.queues.email.add('resetPassword', {
    email,
    code,
  }, {
    attempts: 3,
    backoff: 10000,
  })

  return reply.send({
    message: 'Email sent to the queue!',
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function image(req, reply) {
  const {
    id: userId,
  } = req.session.user
  const {
    mimetype,
  } = req.body

  const filename = userId

  const signedUrl = req.server.s3.avatars.generateSignedUrl({
    filename,
    mimetype,
  })
  const finalUrl = req.server.s3.avatars.getUrl(filename)
  await req.server.s3.avatars.invalidateFiles({
    paths: [filename],
  })

  await req.server.models.User
    .query()
    .where({
      id: userId,
    })
    .update({
      image_url: finalUrl,
    })
    .run()

  reply.code(200).send({
    signedUrl,
    filename,
    finalUrl,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function removeImage(req, reply) {
  const {
    id: userId,
  } = req.session.user

  await req.server.models.User
    .query()
    .where({
      id: userId,
    })
    .update({
      image_url: null,
    })
    .run()

  reply.code(200)
}

async function usersReportKYC(req, reply) {
  const {
    column = 'kyc',
    order = 'DESC',
  } = req.query

  const columnsToSelect = [
    'Users.id',
    'Users.first_name',
    'Users.last_name',
    'Users.email',
    'Users.phone',
    'Users.kyc',
  ]

  const columnsToGroupBy = [
    'Users.id',
    'Users.first_name',
    'Users.last_name',
    'Users.email',
    'Users.phone',
    'Users.kyc',
  ]

  let columnToOrder = column

  if (!['last_access'].includes(columnToOrder)) {
    columnToOrder = `Users.${columnToOrder}`
  }

  const usersData = await req.server.apiDb
    .selectFrom('Users')
    .select(({ fn }) => [
      ...columnsToSelect,
      fn.max('UserSessions.login_at').as('last_access'),
    ])
    .leftJoin('UserSessions', 'UserSessions.user_id', 'Users.id')
    .where(eb =>
      eb('Users.kyc', 'is not', null),
    )
    .groupBy(columnsToGroupBy)
    .orderBy(sql`${sql.ref(columnToOrder)} ${sql.raw(order.toLowerCase())} NULLS LAST`)
    .execute()

  const createReport = await req.server.utils.usersReportsBuilder(usersData)

  return reply.send(createReport)
}

function notifyActiveUser({
  email,
  name,
}) {
  const webhook = new IncomingWebhook(env.CLICKMAX_ACTIVE_USER_SLACK_URL)

  return webhook.send({
    text: `New Active User: ${email}`,
    blocks: [{
      type: 'header',
      text: {
        type: 'plain_text',
        text: 'New Active User',
        emoji: true,
      },
    },
    {
      type: 'section',
      fields: [{
        type: 'mrkdwn',
        text: `*Name*\n${name}`,
      },
      {
        type: 'mrkdwn',
        text: `*Email*\n${email}`,
      },
      ],
    },
    {
      type: 'context',
      elements: [{
        type: 'mrkdwn',
        text: 'Engineering Team',
      }],
    },
    ],
  })
}

export { notifyActiveUser }
