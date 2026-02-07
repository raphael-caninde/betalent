import { randomUUID } from 'node:crypto'
import { pagePublishConfig } from '@clickmax/config'

export default async function(scope) {
  const { object, string } = scope.schema

  scope.get('/projects/:projectSlug/pages/:pageSlug/editor', {
    handler: list,
    onRequest: scope.authorize,
  })

  scope.post('/projects/:projectSlug/pages/:pageSlug/publish', {
    handler: publish,
    onRequest: scope.authorize,
  })

  scope.put('/projects/:projectSlug/pages/:pageSlug/editor', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object({
        html: string(),
        mainCss: string(),
        sectionCss: string(),
      }),
    },
  })

  scope.get('/projects/:projectSlug/pages/:pageSlug/upload', {
    handler: upload,
    onRequest: scope.authorize,
    schema: {
      querystring: object({
        mimetype: string(),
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
async function list(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const { id: userId } = req.session.user

  const where = {
    'Projects.slug': projectSlug,
    'Projects.owner_id': userId,
    slug: pageSlug,
  }

  const [page] = await req.server.models.Page.query()
    .select(
      'body',
      'main_css',
      'section_css',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where(where)
    .fetch()
    .run()

  return reply.send({
    html: page.body,
    mainCss: page.mainCss,
    sectionCss: page.sectionCss,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function publish(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const { id: userId } = req.session.user
  const { html, mainCss, sectionCss } = req.body

  const where = {
    'Projects.slug': projectSlug,
    'Projects.owner_id': userId,
    slug: pageSlug,
  }

  const [pageToPublish] = await req.server.models.Page.query()
    .select(
      'id',
      'Domains.name AS domainName',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where(where)
    .fetch()
    .run()

  const [page] = await req.server.models.Page.updateById(
    {
      id: pageToPublish.id,
    },
    {
      body: html,
      main_css: mainCss,
      section_css: sectionCss,
    })

  if (page.editorVersion === 'v2') {
    await req.server.queues.page.add('publishV2', {
      pageId: page.id,
    },
    pagePublishConfig,
    )
  } else {
    await req.server.queues.page.add('publish', {
      projectId: page.projectId,
      pageId: page.id,
      pageType: page.type,
      title: page.seoName || page.name,
      description: page.seoDescription || page.name,
      body: page.body,
      mainCss: page.mainCss,
      sectionCss: page.sectionCss,
      headScripts: page.configs?.scriptHead,
      bodyScripts: page.script,
      scriptPixel: page.configs?.scriptPixel,
      scriptGTM: page.configs?.scriptGTM,
    },
    pagePublishConfig,
    )
  }

  return reply.send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function update(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const { id: userId } = req.session.user
  const { html, mainCss, sectionCss } = req.body

  const [project] = await req.server.models.Project.findBySlug({
    slug: projectSlug,
    ownerId: userId,
  })

  const [page] = await req.server.models.Page.updateBySlug(
    {
      slug: pageSlug,
      projectId: project.id,
    },
    {
      body: html,
      main_css: mainCss,
      section_css: sectionCss,
    })

  return reply.send({
    html: page.body,
    mainCss: page.mainCss,
    sectionCss: page.sectionCss,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function upload(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const { id: userId } = req.session.user
  const { mimetype } = req.query

  const where = {
    'Projects.slug': projectSlug,
    'Projects.owner_id': userId,
    slug: pageSlug,
  }

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'project_id',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where(where)
    .fetch()
    .run()

  const filename = `${page.projectId}/${page.id}/uploads/${randomUUID()}`

  const signedUrl = req.server.s3.projects.generateSignedUrl({ filename, mimetype })
  const finalUrl = req.server.s3.projects.getUrl(filename)
  await req.server.s3.projects.invalidateFiles({ paths: [filename] })

  return reply.send({ signedUrl, finalUrl })
}
