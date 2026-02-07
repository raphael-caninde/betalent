export default function(scope) {
  return async function cacheUserAccess({ userId, keys = [] }) {
    const userKey = `{clickmax-accounts}:user:${userId}`

    try {
      const data = await scope.utils.accessGeneration({ ownerId: userId })

      if (data) {
        await scope.redis.set(
          userKey,
          JSON.stringify({
            ...data,
            keys,
          }),
        )

        return data
      }

      await scope.redis.set(
        userKey,
        JSON.stringify({
          keys,
        }),
      )
    } catch (error) {
      scope.log.error(`Error caching user access for userId ${userId}:`, error)
    }
    return null
  }
}
