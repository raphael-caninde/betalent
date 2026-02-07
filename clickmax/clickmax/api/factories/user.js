import cryptoRandomString from 'crypto-random-string'

export default ({ BaseFactory, falso, models }) => class User extends BaseFactory {
  static Model = models.User

  static collection() {
    const firstName = falso.randFirstName({ withAccents: false })
    const lastName = falso.randLastName({ withAccents: false })

    const randomNumber = (min, max) => falso.randNumber({ min, max })

    return {
      id: falso.randUuid(),
      first_name: firstName,
      last_name: lastName,
      email: falso.randEmail({ firstName, lastName }),
      template: falso.randBoolean(),
      phone: `(${randomNumber(10, 99)}) ${randomNumber(90000, 99999)}-${randomNumber(1000, 9999)}`,
      token: cryptoRandomString({ length: 32, type: 'alphanumeric' }),
      active: true,
    }
  }
}
