import { RedisStore } from 'connect-redis'

/** @internal */
export class RStore extends RedisStore {
  override async set(
    sid: string,
    session: any,
    cb: (err?: unknown, data?: any) => void,
  ): Promise<void> {
    if (session.user) {
      return super.set(sid, session, cb)
    }
    return cb()
  }
}
