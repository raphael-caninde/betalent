export default ({ BaseFactory, falso, models }) => class Course extends BaseFactory {
  static Model = models.Course

  static collection() {
    return {
      id: falso.randUuid(),
      code: `${falso.randWord()}_${falso.randUuid()}`,
    }
  }
}
