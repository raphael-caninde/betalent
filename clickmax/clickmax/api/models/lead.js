export default ({
  Model,
  string,
}) => class Lead extends Model {
  static tableName = 'Leads'

  static updatedAt = 'updated_at'

  static parser = {
  }

  static serializers = {
    configs: configs => typeof configs === 'string'
      ? JSON.parse(configs)
      : configs,
  }

  static get fields() {
    return {
      pageId: string(),
      ownerId: string(),
      fullName: string(),
      email: string(),
      telephone: string(),
    }
  }

  static columns = [
    'id',
    'page_id',
    'owner_id',
    'full_name',
    'email',
    'telephone',
    'configs',
    'created_at',
    'updated_at',
  ]
}
