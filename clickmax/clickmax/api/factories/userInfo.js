export default ({ BaseFactory, falso, models }) => class UserInfo extends BaseFactory {
  static Model = models.User

  static collection() {
    const randomNumber = (min, max) => falso.randNumber({ min, max })

    return {
      id: falso.randUuid(),
      cpf: `${randomNumber(100, 999)}.${randomNumber(100, 999)}.${randomNumber(100, 999)}-${randomNumber(10, 99)}`,
      birth_date: `${randomNumber(1950, 2000)}-${randomNumber(1, 12)}-${randomNumber(1, 30)}`,
    }
  }
}
