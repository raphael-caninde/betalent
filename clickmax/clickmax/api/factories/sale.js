export default ({ BaseFactory, falso, models }) => class Sale extends BaseFactory {
  static Model = models.Sale

  static collection() {
    return {
      id: falso.randUuid(),
    }
  }
}
