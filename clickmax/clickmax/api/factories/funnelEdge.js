export default ({ BaseFactory, falso, models }) => class FunnelEdge extends BaseFactory {
  static Model = models.FunnelEdge

  static collection() {
    return {
      id: falso.randUuid(),
      type: falso.rand(['upsell', 'downsell']),
    }
  }
}
