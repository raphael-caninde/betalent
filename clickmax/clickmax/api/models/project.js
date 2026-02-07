export default ({
  Model,
  string,
  boolean,
  object,
}) => class Project extends Model {
  static tableName = 'Projects'
  static updatedAt = 'updated_at'
  static deletedAt = 'deleted_at'

  static parser = {
  }

  static serializers = {
    active: active => !!active,
    isDefault: isDefault => !!isDefault,
    setup: setup => typeof setup === 'string'
      ? JSON.parse(setup)
      : setup,
  }

  static get fields() {
    return {
      ownerId: string(),
      name: string(),
      slug: string(false, {
        pattern: '^[a-zA-Z0-9-]*$',
      }),
      imageIconUrl: string(true),
      imageCoverUrl: string(true),
      active: boolean(true),
      isDefault: boolean(false),
      setup: object({
        confirmedWebhook: boolean(),
        checkoutLink: string(true),
        useClickmaxDomain: boolean(),
        funnelId: string(true),
      }),
    }
  }

  static columns = [
    'id',
    'owner_id',
    'name',
    'slug',
    'active',
    'created_at',
    'updated_at',
    'image_icon_url',
    'image_cover_url',
    'deleted_at',
    'configs',
    'setup',
    'is_imported',
    'is_default',
  ]

  static findByOwner(ownerId) {
    return this.findAll({ owner_id: ownerId })
  }

  static findBySlug({ slug, ownerId }) {
    return this.query()
      .where({
        slug,
        owner_id: ownerId,
      })
      .fetch()
      .run()
  }

  static findById({ id, ownerId }) {
    return this.query()
      .where({
        id,
        owner_id: ownerId,
      })
      .fetch()
      .run()
  }

  static findByIsImported({ ownerId }) {
    return this.query()
      .where({
        owner_id: ownerId,
        is_imported: true,
      })
      .whereNull('deleted_at')
      .orderBy('created_at', 'desc')
      .fetch()
      .run()
  }

  static async findOrSetDefaultProject({ ownerId }) {
    const defaultProjects = await this.query()
      .where({
        owner_id: ownerId,
        is_default: true,
      })
      .whereNull('deleted_at')
      .limit(1)
      .fetch()
      .run()

    let defaultProject = defaultProjects?.[0]

    if (!defaultProject) {
      const firstProject = await this.query()
        .where({
          owner_id: ownerId,
        })
        .whereNull('deleted_at')
        .orderBy('created_at', 'asc')
        .limit(1)
        .fetch()
        .run()

      if (firstProject[0]) {
        await this.query()
          .where({ id: firstProject[0].id })
          .whereNull('deleted_at')
          .update({ is_default: true })
          .run()

        defaultProject = firstProject[0]
        defaultProject.is_default = true
      }
    }

    return defaultProject
  }

  static async setDefaultProject({ ownerId, project }) {
    await this.query()
      .where({ owner_id: ownerId })
      .whereNull('deleted_at')
      .update({ is_default: false })
      .run()

    await this.query()
      .where({ id: project.id })
      .whereNull('deleted_at')
      .update({ is_default: true })
      .run()

    project.isDefault = true
    return project
  }

  static async updateBySlug({ slug, userId, transaction }, data) {
    const payload = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== null))
    return (transaction ? this.query(transaction) : this.query())
      .returning(
        'id',
        'owner_id',
        'name',
        'slug',
        'image_icon_url',
        'image_cover_url',
        'active',
        'setup',
        'created_at',
        'updated_at',
      )
      .where({
        owner_id: userId,
        slug,
      })
      .whereNull('deleted_at')
      .update(payload)
      .run()
  }

  static async deleteBySlug({ slug, userId, transaction }) {
    return this.query(transaction)
      .where({
        owner_id: userId,
        slug,
      })
      .whereNull('deleted_at')
      .update({ deleted_at: new Date() })
      .run()
  }

  static async verifyIfExists({ name, userId }) {
    return this.query()
      .where({
        owner_id: userId,
      })
      .where('name', 'like', name)
      .fetch()
      .run()
  }
}
