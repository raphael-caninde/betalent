import {
  adConversionPlatforms,
  webhookPlatforms,
} from '@clickmax/config'

export default async function(scope) {
  scope.get('/projects/:projectSlug/onboarding', {
    handler: show,
    onRequest: scope.authorize,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function show(req, reply) {
  const { projectSlug } = req.params
  const { id: userId } = req.session.user

  const [project] = await req.server.models.Project.findBySlug({
    slug: projectSlug,
    ownerId: userId,
  })

  const cards = {
    register: true,
    project: true,
    funnel: false,
    page: false,
    checkout: !!project.setup.checkoutLink,
    webhook: project.setup.confirmedWebhook,
    domain: false,
    product: false,
    pixel: false,
    seller: false,
  }

  // funnel check //

  const funnelPayload = {}

  if (project.setup.funnelId) {
    funnelPayload.id = project.setup.funnelId
  } else {
    funnelPayload.project_id = project.id
  }

  const [funnel] = await req.server.models.Funnel.query()
    .select(
      ...req.server.models.Funnel.columns,
      'Domains.id AS domainId',
      'Domains.name AS domainName',
    )
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where(funnelPayload)
    .orderBy('created_at', 'ASC')
    .fetch()
    .run()

  cards.funnel = !!funnel

  // page check //

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'name',
      'slug',
      'Domains.name AS domainName',
    )
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where({
      project_id: project.id,
    })
    .orderBy('created_at', 'ASC')
    .fetch()
    .run()

  cards.page = !!page || !!project.setup.funnelId

  // webhook check //

  const queryParams = {
    page: 1,
    perPage: 1,
    column: 'created_at',
    order: 'ASC',
    type: 'in',
    status: true,
  }

  for await (const key of Object.keys(webhookPlatforms)) {
    if (project.setup.checkoutLink && (project.setup.checkoutLink.replace(/[^a-zA-Z]/g, '')).includes(key)) {
      queryParams.platform = key
      break
    }
  }

  const filters = Object.entries(queryParams)
    .filter(([key, value]) => value !== null)
    .map(([key, value]) => `${key}=${value}`)
    .join('&')

  const url = env.CLICKMAX_API_WEBHOOKS_URL
  const response = await fetch(`${url}owners/${userId}/webhooks?${filters}`,
    {
      headers: {
        'Content-Type': 'application/json',
        'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
      },
    },
  )

  const { data } = await response.json()

  const webhook = data.webhooks[0] || null

  cards.webhook = cards.webhook || (!project.setup.funnelId && !!webhook)

  // domain check //

  let [domain] = await req.server.models.Domain.query()
    .select('id', 'name', 'origin', 'status', 'options')
    .where({
      project_id: project.id,
      origin: project.setup.useClickmaxDomain ? 'clickmax' : 'external',
    })
    .orderBy('created_at', 'ASC')
    .fetch()
    .run()

  if (domain?.status === 'disconnected') {
    [domain] = await req.server.models.Domain.query()
      .select('id', 'origin', 'status', 'options')
      .where({
        project_id: project.id,
        origin: 'clickmax',
      })
      .fetch()
      .run()
  }

  cards.domain = domain?.status === 'connected'

  // product check //

  {
    const url = env.CLICKMAX_PRODUCTS_API_URL
    const response = await fetch(`${url}/products?projectId=${project.id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Cookie: req.headers.cookie,
      },
    })

    const json = await response.json()

    cards.product = !!json.length
  }

  // pixel check //

  cards.pixel = domain?.options
    ? Object.keys(domain.options).some(key =>
      Object.keys(adConversionPlatforms).includes(key) && domain.options[key] !== null)
    : false

  // seller check //

  {
    const url = env.CLICKMAX_PAYMENTS_API_URL.replace(/\/$/, '')
    const response = await fetch(`${url}/sellers`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Cookie: req.headers.cookie,
      },
    })

    const json = await response.json()

    cards.seller = !!json.bankAccount?.account || false
  }

  return reply.send({
    cards,
    project,
    page: page
      ? {
          ...page,
          url: `${page.domainName}/${page.slug}`,
        }
      : null,
    funnel: funnel
      ? {
          ...funnel,
          url: `${funnel.domainName}/${funnel.path}`,
        }
      : null,
    domain,
    webhook,
  })
}
