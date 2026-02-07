export default ({
  Model,
  string,
  object,
}) => class Course extends Model {
  static tableName = 'Courses'
  static deletedAt = 'deleted_at'
  static updatedAt = 'updated_at'

  static parser = {
  }

  static serializers = {
  }

  static get fields() {
    return {
      code: string(),
    }
  }

  static columns = [
    'id',
    'code',
    'expire_at',
    'created_at',
    'updated_at',
  ]
}
