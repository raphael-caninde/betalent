export default ({ BaseFactory, falso, models }) => class FunnelNode extends BaseFactory {
  static Model = models.FunnelNode

  static collection() {
    return {
      id: falso.randUuid(),
      type: 'page',
      end: falso.randBoolean(),
      total_views: falso.randNumber({ min: 10, max: 1000 }),
    }
  }
}
