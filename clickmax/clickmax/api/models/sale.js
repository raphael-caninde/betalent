export default ({
  Model,
}) => class Sale extends Model {
  static tableName = 'Sales'

  static updatedAt = 'updated_at'

  static parser = {
  }

  static serializers = {
  }
}
