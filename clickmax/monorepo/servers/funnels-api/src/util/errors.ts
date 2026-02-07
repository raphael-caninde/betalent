import { tp } from './fastify.js'

export default tp(async (scope) => {
  scope.setErrorHandler((error, _, reply) => {
    reply.status(400)

    if (error.message === 'INVALID_CREDENTIALS') {
      reply.send({
        error: true,
        code: 'INVALID_CREDENTIALS',
      })

      return
    }

    if (error.message === 'DUPLICATED') {
      reply.send({
        error: true,
        code: 'DUPLICATED',
      })

      return
    }

    if (error.name === 'NotFoundError') {
      reply.send({
        error: true,
        code: 'NOT_FOUND',
        field: error.message,
      })

      return
    }

    if (error.name === 'BadRequestError') {
      reply.send({
        error: true,
        code: 'BAD_REQUEST',
        field: error.message,
      })

      return
    }

    if (error.name === 'ForbiddenError') {
      reply.send({
        error: true,
        code: 'FORBIDDEN',
        field: error.message,
      })

      return
    }
    if (error.message.includes('UNAUTHORIZED')) {
      reply.send({
        error: true,
        code: 'UNAUTHORIZED',
        field: error.message,
      })

      return
    }

    if (error.message.includes('PLAN_EXCEEDED')) {
      reply.send({
        error: true,
        code: 'PLAN_EXCEEDED',
        reason: error.message.split(':')[1],
        value: error.message.split(':')[2],
      })

      return
    }

    if (error.message.includes('OBJECT_NOT_EXISTS')) {
      reply.send({
        error: true,
        code: 'OBJECT_NOT_EXISTS',
        field: `${error.message.split(':')[1]}`,
      })

      return
    }

    reply.send(error)
  })
})
