import { type FastifyTypeRequest, tp } from '@clickmax/api-utils'
import { httpErrors } from '@fastify/sensible'
import { Env } from './environment.js'

declare module 'fastify' {
  interface FastifyInstance {
    /**
     * Um `onRequest` handler que verifica se o usuário está autenticado.
     *
     * **Any** é usado para não quebrar os tipos dentro das rotas.
     */
    outsiderAuthorize: any
  }
}

export default tp(async (scope) => {
  scope.decorate('outsiderAuthorize', outsiderAuthorize)
})

async function outsiderAuthorize(this: void, req: FastifyTypeRequest) {
  if (req.headers['outsider-authorization'] !== Env.CLICKMAX_OUTSIDER_INPUT_TOKEN) {
    throw httpErrors.unauthorized()
  }
}
