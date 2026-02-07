export default ({ BaseFactory, falso, models }) => class Lead extends BaseFactory {
  static Model = models.Lead

  static collection() {
    const firstName = falso.randFirstName({ withAccents: false })
    const lastName = falso.randLastName({ withAccents: false })

    return {
      id: falso.randUuid(),
      full_name: `${firstName} ${lastName}`,
      email: falso.randEmail({ firstName, lastName }),
      telephone: falso.randPhoneNumber({ countryCode: 'BR' }),
    }
  }
}
