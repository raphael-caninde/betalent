import { randomUUID } from 'node:crypto'

export default function(scope) {
  return async function createProject({
    projectName,
    ownerId,
    affiliateId,
    projectSlug,
    transaction,
  }) {
    let newProjectName = projectName

    const userId = affiliateId ?? ownerId
    const [hasProject] = await scope.models.Project.verifyIfExists({ name: projectName, userId })

    if (hasProject) {
      if (!affiliateId) {
        throw new Error('UNIQUE: : name')
      }
      newProjectName = await scope.utils.handleDuplicatedProjectName({ projectName, affiliateId })
    }

    const slug = await scope.utils.createUniqueSlug({ name: projectName })

    const newProjectPayload = {
      id: randomUUID(),
      owner_id: userId,
      name: newProjectName,
      slug,
      setup: JSON.stringify({
        confirmedWebhook: false,
        checkoutLink: null,
        useClickmaxDomain: false,
        funnelId: null,
      }),
      is_imported: !!affiliateId,
    }

    // Register new project or duplicate (if it is an affiliate duplication)
    const [project] = await scope.models.Project.query(transaction)
      .returning(
        'id',
        'owner_id',
        'name',
        'slug',
        'image_icon_url',
        'image_cover_url',
        'active',
        'created_at',
        'updated_at',
        'is_imported',
      )
      .insert(newProjectPayload)
      .run()

    // Handle image copies to S3
    if (affiliateId && projectSlug) {
      const [sourceProject] = await scope.models.Project.query()
        .select('image_icon_url', 'image_cover_url')
        .where({ 'Projects.slug': projectSlug, owner_id: ownerId })
        .fetchAll()
        .run()
      await scope.utils.handleImageCopy(project, sourceProject, affiliateId, transaction)
    }

    const clickmaxDomain = {
      production: 'clickmax.xyz',
      staging: 'clickmax.dev',
      default: 'clickmax.localhost',
    }

    const domainName = `${project.slug}.${clickmaxDomain[env.CLICKMAX_ENV] || clickmaxDomain.default}`

    const [domain] = await scope.models.Domain.create({
      userId,
      projectId: project.id,
      name: domainName,
      status: 'connected',
      origin: 'clickmax',
      transaction,
    })

    scope.queues.webhook.add(
      'outgoingIngest',
      {
        ownerId: userId,
        trigger: 'PROJECT_CREATED',
        body: {
          name: project.name,
        },
      },
      {
        attempts: 1,
      },
    )
    return { project, domain }
  }
}
