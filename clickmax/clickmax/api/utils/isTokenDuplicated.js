export default function(scope) {
  return async function isTokenDuplicated(token) {
    const funnelCount = await scope.models.Funnel.query().count().where({ token }).fetchAll().run()
    if (funnelCount > 0) {
      throw new Error('token already in use')
    }
    return false
  }
}
