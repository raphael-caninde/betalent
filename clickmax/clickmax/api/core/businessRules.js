import fp from 'fastify-plugin'

export default fp(async(scope) => {
  scope.decorateRequest('access', null)

  scope.decorateReply('allowAccessOrReturn', async function() {
    const userId = this.request.session.user.id
    const userKey = `{clickmax-accounts}:user:${userId}`
    const defaultEmailValidation = /@betalent\.tech|@bemobile\.tech|@bilhon\.tech|@bilhon\.com|@clickmax\.io|@sollostech\.com|@sbtecnologia\.com/.test(this.request.session.user.email)
    let userAccess = await scope.redis.get(userKey)

    if (!userAccess || !JSON.parse(userAccess).access) {
      userAccess = await scope.utils.cacheUserAccess({
        userId,
      })
    } else {
      userAccess = JSON.parse(userAccess)
    }

    if (!userAccess?.access) {
      if (defaultEmailValidation) {
        this.request.access = { legacy: true }
        await scope.redis.set(
          userKey,
          JSON.stringify({
            access: this.request.access,
          }),
        )
        return
      }
      await this.request.session.destroy()
      return this.badRequest('INVALID_CREDENTIALS')
    }

    this.request.access = userAccess?.access
  })

  async function manageLoggedKeys({
    keys,
    key,
    devices,
  }) {
    const index = keys.indexOf(key)

    if (index !== -1) {
      keys.splice(index, 1)
    }

    const keysToRemove = keys.slice(0, Math.max(keys.length - devices + 1, 0))
    if (keysToRemove.length) {
      await scope.redis.del(...keysToRemove.map(key => `{clickmax}:session:${key}`))
    }
    keys.splice(0, keysToRemove.length)

    keys.push(key)
  }

  scope.decorateRequest('limitUserDevices', async function({
    key,
    userId,
  }) {
    if (!this.access?.legacy) {
      const userKey = `{clickmax-accounts}:user:${userId}`

      const userAccount = JSON.parse(await scope.redis.get(userKey))

      const keys = userAccount?.keys ?? []
      const devices = userAccount?.access?.features?.devices ?? 1

      await manageLoggedKeys({
        keys,
        key,
        devices,
      })

      await scope.redis.set(
        userKey,
        JSON.stringify({
          access: this.access,
          keys,
        }),
      )
    }
  })

  scope.decorateRequest('disconnectUserDevice', async function({
    key,
    userId,
  }) {
    if (!this.access?.legacy) {
      const userKey = `{clickmax-accounts}:user:${userId}`

      const res = await scope.redis.get(userKey)
      const userAccount = res ? JSON.parse(res) : null

      const keys = userAccount?.keys ?? []

      const index = keys.indexOf(key)
      if (index !== -1) {
        keys.splice(index, 1)
      }

      await scope.redis.set(
        userKey,
        JSON.stringify({
          keys,
        }),
      )
    }
  })

  async function getCount(model, conditions) {
    return await model.query()
      .count()
      .where(conditions)
      .fetch()
      .run()
  }

  async function getCountWithJoin(model, tableName, conditions) {
    return await model.query()
      .count()
      .leftJoin({ model: { tableName, deletedAt: 'deleted_at' } }, 'id', 'project_id')
      .where(conditions)
      .fetch()
      .run()
  }

  async function featureCount({
    feature,
    ownerId,
  }) {
    let listResponse
    let list

    switch (feature) {
      case 'domains':
        return getCount(scope.models.Domain, { owner_id: ownerId, origin: 'external' })
      case 'funnels':
        return getCountWithJoin(scope.models.Funnel, 'Projects', { 'Projects.owner_id': ownerId })
      case 'leads':
        return getCount(scope.models.Lead, { owner_id: ownerId })
      case 'pages':
        return getCountWithJoin(scope.models.Page, 'Projects', { 'Projects.owner_id': ownerId })
      case 'projects':
        return getCount(scope.models.Project, { owner_id: ownerId })
      case 'webhooks':
        listResponse = await fetch(
          `${env.CLICKMAX_API_WEBHOOKS_URL}owners/${ownerId}/webhooks`,
          {
            headers: {
              'Content-Type': 'application/json',
              'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
            },
          },
        )

        list = await listResponse.json()
        return list.meta.countItens
      default:
        return 0
    }
  }

  scope.decorateRequest('featureBlock', async function({
    feature,
    inserts = 1,
  }) {
    if (!this.access.features || this.access.legacy) {
      return
    }
    const count = await featureCount({ feature, ownerId: this.session.user.id })
    if (typeof this.access.features[feature] === 'number') {
      if (
        this.access.features[feature] > 0 &&
        this.access.features[feature] < count + inserts
      ) {
        throw new Error(`PLAN_EXCEEDED:${feature}:${this.access.features[feature]}`)
      }
    } else if (typeof this.access.features[feature] === 'string') {
      if (
        this.access.features[feature] === ''
      ) {
        throw new Error(`PLAN_UNAUTHORIZED:${feature}:${this.access.features[feature]}`)
      }
    } else if (!this.access.features[feature]) {
      throw new Error(`PLAN_UNAUTHORIZED:${feature}`)
    }
  })

  scope.decorateRequest('getFeatureCount', async function({
    feature,
  }) {
    const features = this.access?.features
    return features ? features[feature] : null
  })
})
