import { randomUUID } from 'node:crypto'

export default ({
  Model,
  string,
  boolean,
  object,
  number,
  array,
}) => class Cloaker extends Model {
  static tableName = 'Cloakers'
  static updatedAt = 'updated_at'
  static deletedAt = 'deleted_at'

  static parser = {
  }

  static serializers = {
    active: active => !!active,
    filters: filters => typeof filters === 'string'
      ? JSON.parse(filters)
      : filters,
    options: options => typeof options === 'string'
      ? JSON.parse(options)
      : options,
  }

  static get fields() {
    return {
      projectId: string(),
      domainId: string(),
      name: string(),
      route: string(false, {
        pattern: '^[a-zA-Z0-9-]*$',
      }),
      active: boolean(),
      filters: object(
        {
          blockedCountries: array(),
          blockedOS: array(),
          blockedIPs: array(),
          blockedBrowsers: array(),
          blockedPlatforms: array(),
        },
      ),
      neutralPageType: string(true),
      neutralPageUrl: string(true),
      neutralPageId: string(true),
      adPageType: string(true),
      adPageUrl: string(true),
      adPageId: string(true),
      options: object(
        {
          clicksToForceNeutralPageUpTo: number(),
          disableBackButton: boolean(),
          replaceBackButtonUrl: string(),
          fixDestinationLinkForRepeatedHits: boolean(),
          blockWithoutUTM: boolean(),
          disableRightClick: boolean(),
        },
      ),
    }
  }

  static columns = [
    'id',
    'project_id',
    'domain_id',
    'name',
    'route',
    'active',
    'filters',
    'neutral_page_type',
    'neutral_page_url',
    'neutral_page_id',
    'ad_page_type',
    'ad_page_url',
    'ad_page_id',
    'options',
    'created_at',
    'updated_at',
  ]

  static async create({
    projectId,
    domainId,
    name,
    route,
    active,
    filters,
    neutralPageType,
    neutralPageUrl,
    neutralPageId,
    adPageType,
    adPageUrl,
    adPageId,
    options,
  }, transaction) {
    return this.query(transaction)
      .returning(...this.columns)
      .insert({
        id: randomUUID(),
        domain_id: domainId,
        project_id: projectId,
        name,
        route,
        active,
        neutral_page_type: neutralPageType,
        neutral_page_url: neutralPageUrl,
        neutral_page_id: neutralPageId,
        ad_page_type: adPageType,
        ad_page_url: adPageUrl,
        ad_page_id: adPageId,
        filters: JSON.stringify(filters),
        options: JSON.stringify(options),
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

  static async deleteByRoute({ route, projectId }) {
    return this.query()
      .where({
        project_id: projectId,
        route,
      })
      .whereNull('deleted_at')
      .update({ deleted_at: new Date() })
      .run()
  }
}
