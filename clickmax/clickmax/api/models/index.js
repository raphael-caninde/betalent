export default ({ cache, formatters, Query, object, lodash }) => {
  return class Model {
    static tableName = null

    constructor(fields) {
      const parser = this.constructor.parser
      const serializers = this.constructor.serializers
      if (fields) {
        for (const [key, value] of Object.entries(fields)) {
          const toCamel = (key) => {
            if (parser && key in parser) {
              return parser[key]
            }
            return lodash.camelCase(key)
          }
          this[toCamel(key)] = serializers && key in serializers ? serializers[key](value) : value
        }
      }
    }

    static enableCaching() {
      for (const [method, references] of Object.entries(this.caching)) {
        const cacheName = `${this.name.toLowerCase()}:${method}`
        const original = this[method].bind(this)
        cache.define(cacheName, {
          references: (param, key, result) => {
            if (!result) {
              return
            }
            return references(param, key, result)
          },
        }, (...args) => {
          return original.call(this, ...args)
        })
        this[method] = function(...args) {
          return cache[cacheName](...args)
        }
        this[method].invalidate = function(param) {
          cache.invalidateAll(references(param))
        }
      }
    }

    static invalidateCaching() {
      for (const [method, references] of Object.entries(this.invalidateCache)) {
        const original = this[method]
        this[method] = function(...args) {
          references(...args)
          return original.call(this, ...args)
        }
      }
    }

    static schema(...fields) {
      return object(Object.fromEntries(fields.map((field) => {
        return [field, this.fields[field]]
      })))
    }

    static query(transaction) {
      if (!this.tableName) {
        throw new Error(`tableName is not defined on model ${this.name}`)
      }
      return new Query(this, { transaction })
    }

    static findAll(args) {
      const [[id, value]] = Object.entries(args)
      return this
        .query()
        .where(id, value)
        .fetchAll()
        .run()
    }

    static async countFromProject(args) {
      const where = args.where

      const count = this
        .query()
        .count()
        .leftJoin('Projects', 'id', 'project_id')
        .where(where)
        .fetchAll()
        .run()

      return count
    }

    static async paginateWithMeta(args) {
      const columns = args.select || this.columns
      const where = args.where
      const whereIn = args.whereIn
      const { page, perPage } = args.paginate
      const orderBy = args.orderBy

      const countQuery = this.query()
        .count()
        .where(where)

      const dataQuery = this.query()
        .select(...columns)
        .where(where)

      for (const key in whereIn) {
        countQuery.whereIn(key, whereIn[key])
        dataQuery.whereIn(key, whereIn[key])
      }

      if (typeof orderBy[0] === 'object') {
        dataQuery.orderBy(orderBy)
      } else {
        dataQuery.orderBy(...orderBy)
      }

      const [count, data] = await Promise.all([
        countQuery
          .fetchAll()
          .run(),
        dataQuery
          .paginate(page, perPage)
          .run(),
      ])
      return await formatters.paginateWithMeta({
        count,
        data,
        perPage,
      })
    }

    static findAllIn(args) {
      const [[id, value]] = Object.entries(args)
      return value.length > 0
        ? this.query()
          .whereIn(id, value)
          .fetchAll()
          .run()
        : []
    }

    static find(args) {
      const [[id, value]] = Object.entries(args)
      return this
        .query()
        .where(id, value)
        .fetch()
        .run()
    }
  }
}
