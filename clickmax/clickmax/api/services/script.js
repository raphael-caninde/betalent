import cryptoRandomString from 'crypto-random-string'

export default async function(scope) {
  scope.post('/reconnect-domain', {
    handler: reconnectDomain,
  })

  scope.post('/republish-pages', {
    handler: republishPages,
  })

  scope.post('/send-magic-login', {
    handler: sendMagicLogin,
  })

  scope.get('/magic-login', {
    handler: magicLogin,
  })

  scope.post('/send-new-access', {
    /**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
    handler: async(req, reply) => {
      await scope.db.tx(async(transaction) => {
        await sendMail(req, reply, transaction)
      })
    },
  })

  scope.post('/upload-image', {
    handler: uploadImage,
  })
}

async function magicLogin(req, reply) {
  const { token, redirect } = req.query
  const user = await req.server.redis.get(`{clickmax-accounts}:magic-login:${token}`)

  if (!user) {
    return reply.redirect('/login', 302)
  }

  req.session.user = JSON.parse(user)

  if (redirect) {
    return reply.redirect(`/${redirect}`, 302)
  }

  return reply.redirect('/welcome', 302)
}

async function uploadImage(req, reply) {
  if (req.headers.auth !== env.CLICKMAX_WEBHOOKS_TOKEN) {
    return reply.status(201).send({})
  }
  const { image, filename, mimetype } = req.body

  const imageBuffer = Buffer.from(image, 'base64')

  try {
    await req.server.s3.projects.upload(filename, imageBuffer, { ContentType: mimetype })

    const finalUrl = req.server.s3.projects.getUrl(filename)

    return reply.send({ url: finalUrl }).status(201)
  } catch (error) {
    console.error('Failed to upload image:', error)
    return reply.send({ error: 'Failed to upload image' }).status(500)
  }
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function reconnectDomain(req, reply) {
  if (req.headers.auth !== env.CLICKMAX_WEBHOOKS_TOKEN) {
    return reply.status(201).send({})
  }

  const { domains: domainIDs } = req.body

  if (domainIDs && domainIDs.length > 0) {
    const domains = await req.server.models.Domain.query()
      .select('id', 'name')
      .whereIn('id', domainIDs)
      .fetchAll()
      .run()
    for await (const domain of domains) {
      req.server.queues.domain.add(
        'propagated',
        {
          domainId: domain.id,
          domainName: domain.name,
        },
        {
          attempts: 2,
          backoff: 1000,
        },
      )
    }
  }

  return reply.send({ message: 'sent to queue' }).status(201)
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function republishPages(req, reply) {
  if (req.headers.auth !== env.CLICKMAX_WEBHOOKS_TOKEN) {
    return reply.status(201).send({})
  }
  let { pages: pageIds } = req.body
  const { emails } = req.body

  if (emails && emails.length > 0) {
    const users = await req.server.models.User.query()
      .select('id')
      .whereIn('email', emails)
      .fetchAll()
      .run()

    const userIds = users.map(user => user.id)

    const projects = await req.server.models.Project.query()
      .whereIn('owner_id', userIds)
      .fetchAll()
      .run()

    const projectIds = projects.map(project => project.id)

    const pages = await req.server.models.Page.query()
      .select('id')
      .whereIn('project_id', projectIds)
      .fetchAll()
      .run()

    pageIds = pages.map(page => page.id)
  } else if (!pageIds || !pageIds.length) {
    const pages = await req.server.models.Page.query()
      .select('id')
      .whereNull('editor_version')
      .orWhere('editor_version', '!=', 'broken')
      .fetchAll()
      .run()

    pageIds = pages.map(page => page.id)
  }

  await req.server.queues.scripts.add('pageRepublish', {
    pageIds,
  },
  {
    attempts: 1,
    backoff: 2000,
  })

  return reply.send({ message: 'sent to queue' }).status(201)
}

async function sendMail(req, reply, transaction) {
  const { emails } = req.body

  if (req.headers.auth !== env.CLICKMAX_WEBHOOKS_TOKEN) {
    return reply.status(201).send({})
  }

  const catchedErrors = []
  if (emails && emails.length > 0) {
    const usersUpdatePromise = []
    for await (const email of emails) {
      usersUpdatePromise.push(new Promise((resolve, reject) => {
        req.server.models.User.query(transaction)
          .returning('email', 'token', 'first_name')
          .where('email', email)
          .update({
            token: cryptoRandomString({ length: 32, type: 'alphanumeric' }),
          })
          .run()
          .then(resolve)
          .catch(reject)
      }))
    }

    let updatedUsers
    try {
      updatedUsers = await Promise.all(usersUpdatePromise)
    } catch (error) {
      console.error('An error occurred:', error)
      return reply.status(500).send({ error })
    }

    for await (const [user] of updatedUsers) {
      try {
        await req.server.queues.email.add('newAccess', {
          email: user.email,
          token: user.token,
        },
        {
          attempts: 3,
          backoff: 10000,
        })
      } catch (error) {
        catchedErrors.push(user.email)
      }
    }
  }

  reply.status(201).send({ catchedErrors })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function sendMagicLogin(req, reply) {
  const { email } = req.body

  if (req.headers.auth !== env.CLICKMAX_WEBHOOKS_TOKEN) {
    return reply.status(201).send({})
  }

  await req.server.queues.email.add('magicLogin', {
    email,
  },
  {
    attempts: 3,
    backoff: 10000,
  })

  return reply.send({ message: 'sent to queue' }).status(201)
}
