export default ({
  Model,
  string,
  array,
}) => class Pack extends Model {
  static tableName = 'Packs'
  static updatedAt = 'updated_at'
  static deletedAt = 'deleted_at'

  static parser = {
  }

  static serializers = {
  }

  static get fields() {
    return {
      ownerId: string(),
      name: string(),
      funnels: array(string()),
      pages: array(string()),
      cloakers: array(string()),
      assets: array(string()),
      flows: array(string()),
    }
  }

  static columns = [
    'id',
    'owner_id',
    'name',
    'funnels',
    'pages',
    'cloakers',
    'assets',
    'flows',
    'created_at',
    'updated_at',
  ]
}
