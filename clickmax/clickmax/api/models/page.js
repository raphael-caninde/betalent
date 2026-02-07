export default ({
  Model,
  string,
  boolean,
  object,
  array,
}) => class Page extends Model {
  static tableName = 'Pages'
  static updatedAt = 'updated_at'
  static deletedAt = 'deleted_at'

  static parser = {
  }

  static serializers = {
    template: template => !!template,
    published: published => !!published,
    isSearchEnginesEnabled: isSearchEnginesEnabled => !!isSearchEnginesEnabled,
    isMainPackPage: isMainPackPage => !!isMainPackPage,
    hasPriority: hasPriority => !!hasPriority,
    configs: configs => typeof configs === 'string'
      ? JSON.parse(configs)
      : configs,
    sharedInfo: sharedInfo => typeof sharedInfo === 'string'
      ? JSON.parse(sharedInfo)
      : sharedInfo,
  }

  static get fields() {
    return {
      projectId: string(),
      domainId: string(),
      originalId: string(),
      funnelId: string(),
      name: string(),
      slug: string(false, {
        pattern: '^[a-zA-Z0-9-]*$',
      }),
      type: string(),
      description: string(true),
      body: string(true),
      template: boolean(true),
      published: boolean(true),
      script: string(true),
      mainCss: string(true),
      sectionCss: string(true),
      seoName: string(true),
      seoDescription: string(true),
      seoKeyWords: string(true),
      isSearchEnginesEnabled: boolean(true),
      isMainPackPage: boolean(true),
      socialMediaShareCompanyName: string(true),
      socialMediaShareTitle: string(true),
      socialMediaShareDescription: string(true),
      configs: object({}, {
        formRedirectUrl: string(),
        scriptHead: string(),
        scriptPixel: string(),
        scriptGTM: string(),
      }),
      sharedInfo: object(
        {
          originalOwnerName: string(),
        },
      ),
      tags: array(string()),
      category: string(),
      hex: string(),
      productIds: array(string()),
      hasPriority: boolean(),
    }
  }

  static columns = [
    'id',
    'project_id',
    'domain_id',
    'original_id',
    'funnel_id',
    'name',
    'slug',
    'type',
    'description',
    'body',
    'script',
    'template',
    'published',
    'main_css',
    'seo_name',
    'seo_description',
    'seo_key_words',
    'is_main_pack_page',
    'is_search_engines_enabled',
    'social_media_share_company_name',
    'social_media_share_title',
    'social_media_share_description',
    'section_css',
    'editor_version',
    'configs',
    'tags',
    'pack_id',
    'category',
    'hex',
    'product_ids',
    'has_priority',
    'shared_info',
    'created_at',
    'updated_at',
  ]

  static async updateBySlug({ slug, projectId }, data) {
    const query = this.query()
      .returning(...this.columns)
      .where({ slug })
      .whereNull('deleted_at')

    if (projectId) {
      query.where({ project_id: projectId })
    }

    query.update(data)

    return query.run()
  }

  static async updateById({ id }, data) {
    return this.query()
      .returning(...this.columns)
      .where({ id })
      .whereNull('deleted_at')
      .update(data)
      .run()
  }

  static async deleteBySlug({ slug, projectId }) {
    return this.query()
      .where({
        project_id: projectId,
        slug,
      })
      .whereNull('deleted_at')
      .update({ deleted_at: new Date() })
      .run()
  }
}
