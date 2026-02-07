export default ({
  Model,
  string,
  object,
}) => class FunnelEdge extends Model {
  static tableName = 'FunnelEdges'
  static deletedAt = 'deleted_at'
  static updatedAt = 'updated_at'

  static parser = {
  }

  static serializers = {
  }

  static get fields() {
    return {
      fromNodeId: string(),
      toNodeId: string(),
      type: string(true),
      configs: string(true),
    }
  }
}
