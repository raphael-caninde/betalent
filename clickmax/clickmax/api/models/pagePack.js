export default ({
  Model,
  string,
  boolean,
}) => class PagePack extends Model {
  static tableName = 'PagePacks'
  static updatedAt = 'updated_at'
  static deletedAt = 'deleted_at'

  static parser = {
  }

  static serializers = {
    active: template => !!template,
  }

  static get fields() {
    return {
      ownerId: string(),
      name: string(),
      active: boolean(),
      category: string(),
      hex: string(),
    }
  }

  static columns = [
    'id',
    'owner_id',
    'name',
    'active',
    'category',
    'hex',
    'shared_info',
    'created_at',
    'updated_at',
  ]
}
