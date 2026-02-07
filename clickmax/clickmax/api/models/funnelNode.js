export default ({
  Model,
  string,
  boolean,
  number,
}) => class FunnelNode extends Model {
  static tableName = 'FunnelNodes'
  static deletedAt = 'deleted_at'
  static updatedAt = 'updated_at'

  static parser = {
  }

  static serializers = {
  }

  static get fields() {
    return {
      funnelId: string(),
      type: string(),
      pageId: string(true),
      end: boolean(),
      totalViews: number(),
    }
  }
}
