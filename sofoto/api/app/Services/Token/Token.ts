import Redis from '@ioc:Adonis/Addons/Redis'

export default class TokenService {
  public static async generateToken(clientId: number): Promise<string> {
    const token = Math.floor(100000 + Math.random() * 900000).toString()
    const key = `client:${clientId}:token`

    await Redis.setex(key, 600, token)

    return token
  }

  public static async verifyToken(clientId: number, token: string): Promise<boolean> {
    const key = `client:${clientId}:token`
    const storedToken = await Redis.get(key)

    if (storedToken === token) {
      await Redis.del(key)

      return true
    }

    return false
  }
}
