const { runInContext, createContext } = require('node:vm')
const { dirname, resolve, join } = require('node:path')
const { existsSync, readFileSync } = require('node:fs')

const DotEnv = require('dotenv')
const envSchema = require('env-schema')
const S = require('fluent-json-schema')

const root = dirname(resolve(process.cwd(), process.argv[1]))

addTestFlag()
loadEnvironment()
createEnvironmentFlags()
setupEnvironment()

module.exports.default = globalThis.env
module.exports.keys = Object
  .keys(globalThis.env)
  .filter(key => /^[_\p{Lu}]+$/u.test(key))

function loadEnvironment() {
  let path
  if (globalThis.isTest && (path = findDotEnvPath('.env.test', root))) {
    DotEnv.config({ path })
  }
  // eslint-disable-next-line no-cond-assign
  if (path = findDotEnvPath('.env', root)) {
    DotEnv.config({ path })
  }
}

function findDotEnvPath(fileName, path) {
  let filePath = join(path, fileName)
  if (!existsSync(filePath)) {
    const parent = resolve(path, '..')
    if (parent === path) {
      return null
    }
    filePath = join(parent, fileName)
    if (!existsSync(filePath)) {
      return findDotEnvPath(fileName, parent)
    }
    return filePath
  } else {
    return filePath
  }
}

function setupEnvironment() {
  const manifest = {}
  const manifestPath = join(root, '.env.manifest')
  if (existsSync(manifestPath)) {
    const manifestList = readFileSync(manifestPath, 'utf8')
    for (const prop of manifestList
      .trim()
      .split(/\r?\n/g)
      .map(s => s.trim())
      .filter(Boolean)
    ) {
      manifest[prop] = 1
    }
  }
  process.env = envSchema({
    data: process.env,
    schema: buildFluentSchema(manifest),
  })
  // Manter o process.env em seu shape padrão, sem flags ou helpers
  globalThis.env = { ...process.env }
  globalThis.env.isProd = globalThis.isProd
  globalThis.env.isStaging = globalThis.isStaging
  globalThis.env.isDev = globalThis.isDev
  globalThis.env.from = new Proxy(process.env, {
    get(self, prop) {
      const prefix = `${prop}_`
      const group = {}
      const sliceAt = prefix.length
      for (const variable of module.exports.keys) {
        if (variable.startsWith(prefix)) {
          group[variable.slice(sliceAt).toLowerCase()] = globalThis.env[variable]
        }
      }
      return group
    },
  })
}

function buildFluentSchema(manifest) {
  const schema = readFileSync(join(__dirname, 'schema.js'))
  // Proxy para capturar variáveis do schema.js
  const vars = {}
  const isolate = createContext(
    new Proxy({}, {
      get(_, prop) {
        if (prop in S) {
          return S[prop]
        }
        if (prop === 'values') {
          return S.enum
        }
        if (!(prop in vars)) {
          return undefined
        }
        return vars[prop]
      },
      set(_, prop, value) {
        return vars[prop] = value
      },
    }),
  )

  // Roda o schema.js num contexto isolado do V8
  runInContext(schema, isolate)

  let fluentSchema = S.object()
  for (const [prop, value] of Object.entries(vars)) {
    if (prop in manifest) {
      fluentSchema = fluentSchema.prop(prop, value.required())
    } else {
      fluentSchema = fluentSchema.prop(prop, value)
    }
  }
  return fluentSchema
}

function addTestFlag() {
  const isTest = process.argv.slice(0, 2).some(_ => _.includes('vitest') || _.includes('tinypool'))
  if (isTest) {
    globalThis.isProd = false
    globalThis.isStaging = false
    globalThis.isDev = false
    globalThis.isTest = true
  } else {
    globalThis.isTest = false
  }
}

function createEnvironmentFlags() {
  if (globalThis.isTest) {
    return
  }
  const isProd = process.env.CLICKMAX_ENV === 'production'
  const isStaging = process.env.CLICKMAX_ENV === 'staging'
  const isDev = process.env.CLICKMAX_ENV === 'development'

  globalThis.isProd = isProd
  globalThis.isStaging = isStaging
  globalThis.isDev = isDev
}
