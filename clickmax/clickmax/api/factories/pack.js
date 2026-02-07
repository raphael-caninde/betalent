export default ({ BaseFactory, falso, models }) => class Pack extends BaseFactory {
  static Model = models.Pack

  static collection() {
    return {
      id: falso.randUuid(),
      owner_id: falso.randUuid(),
      name: falso.randWord(),
      funnels: [falso.randUuid(), falso.randUuid()],
      pages: [falso.randUuid(), falso.randUuid()],
      cloakers: [falso.randUuid(), falso.randUuid()],
      assets: [falso.randUuid(), falso.randUuid()],
      flows: [falso.randUuid(), falso.randUuid()],
    }
  }
}
