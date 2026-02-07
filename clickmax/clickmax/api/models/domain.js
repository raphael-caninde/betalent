import { randomUUID } from 'node:crypto'

export default ({
  Model,
  string,
  object,
  boolean,
}) => class Domain extends Model {
  static tableName = 'Domains'
  static updatedAt = 'updated_at'
  static deletedAt = 'deleted_at'

  static parser = {
  }

  static serializers = {
    options: options => typeof options === 'string'
      ? JSON.parse(options)
      : options,
  }

  static get fields() {
    return {
      ownerId: string(),
      projectId: string(),
      pageId: string(),
      name: string(),
      status: string(),
      origin: string(),
      reseller: boolean(),
      options: object(
        {},
        {
          scripts: string(true),
          scriptsHead: string(true),
          privacy: string(true),
          cookies: string(true),
          terms: string(true),
          metaFacebook: string(true),
          metaGoogleAnalytics: string(true),
          metaGoogleAds: string(true),
          metaPinterest: string(true),
          metaTaboola: string(true),
          metaTiktok: string(true),
          metaTwitter: string(true),
        },
      ),
    }
  }

  static findByIdAndOwner({ id, ownerId }) {
    return this.query()
      .where({
        id,
        owner_id: ownerId,
      })
      .fetch()
      .run()
  }

  static columns = [
    'id',
    'owner_id',
    'project_id',
    'page_id',
    'name',
    'status',
    'origin',
    'reseller',
    'options',
    'created_at',
  ]

  static async create({
    userId,
    projectId,
    pageId,
    name,
    origin,
    status,
    options = JSON.stringify({
      hasMetaFacebook: false,
      hasMetaGoogleAnalytics: false,
      hasMetaGoogleAds: false,
      hasMetaPinterest: false,
      hasMetaTaboola: false,
      hasMetaTiktok: false,
      hasMetaTwitter: false,
    }),
    transaction,
  }) {
    return (transaction ? this.query(transaction) : this.query())
      .returning(...this.columns)
      .insert({
        id: randomUUID(),
        owner_id: userId,
        project_id: projectId,
        page_id: pageId,
        name,
        origin,
        status: status || 'connecting',
        options,
      })
      .run()
  }

  static async updateBy({ id, userId }, data) {
    return this.query()
      .returning(...this.columns)
      .where({
        owner_id: userId,
        id,
      })
      .whereNull('deleted_at')
      .update(data)
      .run()
  }

  static async disconnectBy({ id, userId }) {
    return this.query()
      .where({
        owner_id: userId,
        id,
      })
      .whereNull('deleted_at')
      .update({ status: 'disconnected' })
      .run()
  }

  static async deleteBy({ id, userId, name }) {
    return this.query()
      .where({
        owner_id: userId,
        id,
      })
      .whereNull('deleted_at')
      .update({
        deleted_at: new Date(),
        name: `${name}|${id}`,
      })
      .run()
  }
}
