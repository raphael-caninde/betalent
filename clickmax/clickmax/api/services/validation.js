import slugify from 'slugify'

export default async function(scope) {
  const { object, string } = scope.schema

  scope.post('/validate/slug', {
    handler: slugs,
    onRequest: scope.authorize,
    schema: {
      body: object({
        domainId: string(),
        slug: string(false, {
          pattern: '^[a-zA-Z0-9-]*$',
        }),
      },
      {
        originalDomainId: string(true),
        originalSlug: string(true),
      }),
    },
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function slugs(req, reply) {
  const { domainId, slug: rawSlug, originalSlug = '', originalDomainId = '' } = req.body
  const { id: userId } = req.session.user

  if (!domainId) {
    return reply.send({ ok: false })
  }

  const [domain] = await req.server.models.Domain.findByIdAndOwner({
    id: domainId,
    ownerId: userId,
  })

  if (!domain) {
    return reply.send({ ok: false })
  }

  const slug = slugify(rawSlug.slice(0, 60), { strict: true, lower: true })

  const { duplicatedSlugsByProject, duplicatedSlugsByDomain } = await req.server.utils.checkDuplicatedSlugs({
    projectId: domain.projectId,
    domainId,
    slug,
  })

  if (
    (duplicatedSlugsByDomain > 0 && (originalSlug !== slug || originalDomainId !== domainId)) ||
      (duplicatedSlugsByProject > 0 && originalSlug !== slug)
  ) {
    throw new Error('UNIQUE: : slug')
  }

  return reply.send({ ok: true })
}
