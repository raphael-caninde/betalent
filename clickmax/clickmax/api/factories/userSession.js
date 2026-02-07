export default ({ BaseFactory, falso, models }) => class UserSessions extends BaseFactory {
  static Model = models.UserSession

  static collection() {
    return {
      id: falso.randUuid(),
      ip_address: falso.randIp(),
      user_agent: falso.randUserAgent(),
      login_at: falso.randPastDate(),
    }
  }
}
