import { fileURLToPath } from 'node:url'
import { basename, dirname, resolve, join } from 'node:path'
import { readdirSync, lstatSync, readFileSync, writeFileSync } from 'node:fs'
import klaw from 'klaw'

import { keys } from '@clickmax/environment'
import template from 'lodash.template'

const [,, ...args] = process.argv
const __dirname = resolve(dirname(fileURLToPath(import.meta.url)))
const __root = resolve(__dirname, '..')
const readme = template(readFileSync(join(__dirname, 'templates', 'README.md'), 'utf8'))

if (args[0] === 'sync') {
  await genReadme()
}

async function genReadme () {
  const webRoot = resolve(__dirname, '..', 'web')
  const pkgRoot = resolve(__dirname, '..', 'lib')
  const services = getMeta([join(__dirname, '..', 'api'), ...getDirs(webRoot)])
  const packages = getMeta(getDirs(pkgRoot))
  const env = await genEnvironment()
  writeFileSync(join(__root, 'README.md'), readme({ services, packages, env }))
}

async function genEnvironment () {
  const roots = {
    api: {
      path: resolve(__dirname, '..', 'api'),
      keys: {},
    },
  }
  for (const service of getDirs(resolve(__dirname, '..', 'web'))) {
    roots[`web/${basename(service)}`] = { path: resolve(__dirname, '..', 'web', service), keys: {} }
  }
  for (const lib of getDirs(resolve(__dirname, '..', 'lib'))) {
    roots[`lib/${basename(lib)}`] = { path: resolve(__dirname, '..', 'lib', lib), keys: {} }
  }
  const allKeys = {}
  for (const [id, meta] of Object.entries(roots)) {
    for (const key of keys) {
      for await (const entry of walk(meta.path)) {
        const source = readFileSync(join(meta.path, entry.path), 'utf8')
        const fullpath = join(meta.path, entry.path)
        if (source.includes(key)) {
          if (!allKeys[key]) {
            allKeys[key] = []
          }
          if (!allKeys[key].includes(fullpath)) {
            allKeys[key].push(`${id}/${fullpath.slice(meta.path.length + 1)}`)
          }
        }
      }
    }
  }
  for (const key of Object.keys(allKeys)) {
    if (!allKeys[key].length) {
      delete allKeys[key]
    }
  }
  return allKeys
}

function getMeta (packages) {
  const meta = []
  for (const pkg of packages) {
    meta.push(loadJSON(join(pkg, 'package.json')))
    meta.at(-1).path = pkg.slice(__root.length)
  }
  return meta
}

function getDirs (path) {
  return readdirSync(path)
    .map(entry => join(path, entry))
    .filter(entry => !entry.includes('node_modules'))
    .filter(entry => lstatSync(entry).isDirectory())
}

function loadJSON (path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

async function * walk (dir, ignorePatterns = []) {
  const sliceAt = dir.length + (dir.endsWith('/') ? 0 : 1)
  for await (const match of klaw(dir, {
    filter (item) {
      return item && !item.includes('node_modules') && !item.includes('environment/schema.js')
    },
  })) {
    const pathEntry = match.path.slice(sliceAt)
    if (match.path.match(/\.c?jsx?$/m)) {
      yield { stats: match.stats, path: pathEntry }
    }
  }
}
