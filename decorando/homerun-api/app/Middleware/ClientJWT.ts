import * as jwt from 'jsonwebtoken'
import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { secretKey } from 'Config/app'
// import {} from 'App/Exceptions/Handler'

export default class CheckJwt {
  public async handle(ctx: HttpContextContract, next: () => Promise<void>) {
    const { authorization } = ctx.request.headers()

    if (!authorization) {
      throw new Error('JWT Token faltando')
    }
    const [, token] = authorization.split(' ')

    try {
      const payload = jwt.verify(token, secretKey) as any
      const authenticated: any = {}

      authenticated.userId = payload.id
      authenticated.role = payload.role
      ctx.request.authenticated = authenticated

      if (authenticated.role !== 'client') {
        throw new Error('Não autorizado')
      }
    } catch (err) {
      return ctx.response.abort(
        {
          errorMessage: 'Sua sessão foi expirada, por favor realize o login novamente',
          error: String(err),
        },
        401
      )
    }
    await next()
  }
}
