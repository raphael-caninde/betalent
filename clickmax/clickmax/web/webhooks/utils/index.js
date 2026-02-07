import fp from 'fastify-plugin'
import orderBy from './orderBy.js'

export default fp((scope, _, next) => {
  scope.decorate(
    'utils',
    inject({
      orderBy,
    }),
  )

  next()

  function inject(utils) {
    return Object.fromEntries(Object.entries(utils).map(([name, util]) => [name, util(scope)]))
  }
})
