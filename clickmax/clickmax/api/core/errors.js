import fp from 'fastify-plugin'

export default fp((scope, _, next) => {
  scope.setErrorHandler(function(error, request, reply) {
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

    if (error.name === 'UnauthorizedError') {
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

    if (error.message.includes('PLAN_UNAUTHORIZED')) {
      reply.send({
        error: true,
        code: 'PLAN_UNAUTHORIZED',
        reason: error.message.split(':')[1],
        type: error.message.split(':')[2] ?? null,
      })

      return
    }

    if (error.message.includes('UNIQUE')) {
      reply.send({
        error: true,
        code: 'UNIQUE_CONSTRAINT_FAILED',
        field: error.message.split(': ')[2],
      })

      return
    }

    if (error.message.includes('has no column named')) {
      reply.send({
        error: true,
        code: 'COLUMN_NOT_FOUND',
        field: error.message.split('has no column named ')[1],
      })

      return
    }

    if (error.message.includes('NOT NULL')) {
      reply.send({
        error: true,
        code: 'NOT_NULL',
        field: error.message.split(': ')[2],
      })

      return
    }

    if (error.validation?.[0].keyword === 'required') {
      reply.send({
        error: true,
        code: error.validation?.[0].keyword.toUpperCase(),
        field: error.validation?.[0].params.missingProperty,
      })

      return
    }

    if (error.validation?.[0]) {
      reply.send({
        error: true,
        code: error.validation?.[0].keyword.toUpperCase(),
        field: error.validation?.[0].instancePath.replace('/', ''),
      })

      return
    }

    reply.send(error)
  })

  next()
})
