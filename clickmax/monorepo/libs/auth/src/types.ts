/**
 * The user that is available under `req.session.user`.
 */
export type SessionUser = {
  /**
   * The user id.
   */
  id: string

  /**
   * The user first name.
   */
  firstName?: string

  /**
   * The user name.
   */
  name?: string

  /**
   * The user email.
   */
  email?: string

  /**
   * If the user is a internal test user from clickmax.
   */
  template?: boolean

  /**
   * If the request comes from an internal service, this field will be set to true.
   */
  internal?: boolean

  /**
   * If the user is an admin user.
   */
  admin?: boolean
}
