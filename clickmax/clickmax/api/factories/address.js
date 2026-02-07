export default ({ BaseFactory, falso, models }) => class Address extends BaseFactory {
  static Model = models.Address

  static collection() {
    return {
      id: falso.randUuid(),
      country: falso.randWord(),
      city: falso.randWord(),
      state: falso.randWord(),
      zip_code: falso.randWord(),
      street: falso.randWord(),
      number: falso.randNumber(),
      neighborhood: falso.randWord(),
      complement: falso.randWord(),
    }
  }
}
