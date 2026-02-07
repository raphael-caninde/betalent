import { randomUUID } from 'node:crypto'

export default ({
  Model,
  string,
  boolean,
  number,
  object,
  array,
}) => class Funnel extends Model {
  static tableName = 'Funnels'
  static updatedAt = 'updated_at'
  static deletedAt = 'deleted_at'

  static parser = {
  }

  static serializers = {
    template: template => !!template,
    active: active => !!active,
    testMode: testMode => !!testMode,
    showVideos: showVideos => !!showVideos,
    sharedInfo: sharedInfo => typeof sharedInfo === 'string'
      ? JSON.parse(sharedInfo)
      : sharedInfo,
  }

  static get fields() {
    return {
      projectId: string(),
      domainId: string(),
      originalId: string(),
      startNodeId: string(),
      name: string(),
      description: string(),
      path: string(false, {
        pattern: '^[a-zA-Z0-9-]*$',
      }),
      token: string(true),
      sharedName: string(true),
      uniqueShare: boolean(true),
      timesShared: number(),
      template: boolean(true),
      type: string(true),
      category: string(true),
      testMode: boolean(),
      active: boolean(),
      sharedInfo: object(
        {
          originalOwnerName: string(),
        },
      ),
      steps: number(),
      videos: array(string()),
      showVideos: boolean(),
      productIds: array(string()),
      courseId: string(),
    }
  }

  static columns = [
    'id',
    'project_id',
    'domain_id',
    'original_id',
    'name',
    'description',
    'path',
    'template',
    'type',
    'category',
    'test_mode',
    'active',
    'token',
    'start_node_id',
    'shared_name',
    'unique_share',
    'times_shared',
    'shared_at',
    'shared_info',
    'course_id',
    'steps',
    'videos',
    'show_videos',
    'product_ids',
    'created_at',
    'updated_at',
  ]

  static columnsWithTable = [
    'Funnels.id',
    'Funnels.project_id',
    'Funnels.domain_id',
    'Funnels.original_id',
    'Funnels.name',
    'Funnels.description',
    'Funnels.path',
    'Funnels.template',
    'Funnels.type',
    'Funnels.category',
    'Funnels.test_mode',
    'Funnels.active',
    'Funnels.token',
    'Funnels.start_node_id',
    'Funnels.shared_name',
    'Funnels.unique_share',
    'Funnels.times_shared',
    'Funnels.shared_at',
    'Funnels.shared_info',
    'Funnels.course_id',
    'Funnels.steps',
    'Funnels.videos',
    'Funnels.show_videos',
    'Funnels.product_ids',
    'Funnels.created_at',
    'Funnels.updated_at',
  ]

  static findByPath({ path, projectId }) {
    return this.query()
      .where({
        path,
        project_id: projectId,
      })
      .fetch()
      .run()
  }

  static async create({
    projectId,
    domainId,
    name,
    description,
    path,
    template,
    type,
    category,
    productIds,
    active,
    token,
    steps,
    videos,
    showVideos,
  }) {
    return this.query()
      .returning(...this.columns)
      .insert({
        id: randomUUID(),
        project_id: projectId,
        domain_id: domainId,
        name,
        description,
        path,
        template,
        product_ids: productIds || null,
        type: type || null,
        category: category || null,
        active: !!active,
        token: token || null,
        steps: steps || 0,
        videos: videos || null,
        show_videos: showVideos || null,
      })
      .run()
  }

  static async updateById({ id }, data) {
    return this.query()
      .returning(...this.columns)
      .where({ id })
      .whereNull('deleted_at')
      .update(data)
      .run()
  }

  static async deleteByPath({ path, projectId }, transaction) {
    return this.query(transaction)
      .where({
        project_id: projectId,
        path,
      })
      .whereNull('deleted_at')
      .update({ deleted_at: new Date() })
      .run()
  }
}
