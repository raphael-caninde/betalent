export default ({
  Model,
  string,
}) => class PageBuild extends Model {
  static tableName = 'PageBuilds'
  static updatedAt = 'updated_at'

  static parser = {
  }

  static serializers = {
  }

  static get fields() {
    return {
      pageId: string(),
      html: string(),
    }
  }

  static columns = [
    'id',
    'page_id',
    'html',
    'updated_at',
    'created_at',
  ]
}
