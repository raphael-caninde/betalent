import fp from 'fastify-plugin'

export default fp(async(scope) => {
  scope.addHook('preHandler', preHandler)
})

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function preHandler(req, reply) {
  /* istanbul ignore if */
  if (req.method !== 'POST') {
    return
  }

  const config = req.config
  const body = req.body
  const queryStrings = req.query
  const params = req.trackReferer.split('?')?.[1] || ''
  const {
    utm_source: utmSource,
    utm_medium: utmMedium,
    utm_campaign: utmCampaign,
    utm_term: utmTerm,
    utm_content: utmContent,
  } = Object.fromEntries(new URLSearchParams(params))
  const utms = {
    utmSource,
    utmMedium,
    utmCampaign,
    utmTerm,
    utmContent,
  }

  req.logger({
    body,
    queryStrings: req.query,
    utms: {
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
    },
  }, 'Leads | Body and Query Strings')

  let redirectToUrl = config.leads.formRedirectUrl || `https://${req.urlObject.host}/${req.cookies.upsellRedirectUrl || req.urlObject.pagePath}`

  if (queryStrings?.redirect_link) {
    req.logger({ redirect: queryStrings.redirect_link }, 'Leads | Legacy redirect')
    redirectToUrl = queryStrings.redirect_link
  }

  try {
    const fullName = body.fullName || body.name
    const telephone = (body.phone || body.telephone)?.replace(/\D/gm, '')

    // if (req.cookies.leadFunnelId && req.cookies.leadFunnelId === req.cookies.currentFunnelId) {
    //   await req.server.dispatcher.dispatch('crm.lead.update.v1', {
    //     visitorId: req._cm,
    //     ownerId: config.ownerId,
    //     projectId: config.projectId,
    //     pageId: config.page.id,
    //     fullName,
    //     email: body.email,
    //     telephone,
    //     utmSource,
    //     utmMedium,
    //     utmCampaign,
    //     utmTerm,
    //     utmContent,
    //   })

    //   req.logger({ redirect: redirectToUrl }, 'Leads | Updated')
    // } else {
    await req.server.dispatcher.dispatch('crm.lead.create.v1', {
      visitorId: req._cm,
      ownerId: config.ownerId,
      projectId: config.projectId,
      pageId: config.page.id,
      fullName,
      email: body.email,
      telephone,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
    })

    reply.setCookie('leadFunnelId', req.cookies.currentFunnelId, {
      path: '/',
      httpOnly: false,
    })

    req.logger({ redirect: redirectToUrl }, 'Leads | Created')
    // }

    return reply.safeRedirect(
      redirectToUrl,
      utms,
      {
        email: body.email,
        name: fullName,
        phone: telephone,
      },
    )
  } catch (error) {
    req.server.log.error(error)
    req.logger({
      message: error.message,
      name: error.name,
      stack: error.stack,
    }, 'Leads | Error')
    return reply.pageBadRequest(redirectToUrl, utms)
  }
}
