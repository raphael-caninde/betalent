import { join, dirname, resolve } from 'node:path'
import klaw from 'klaw'
import { findStaticImports } from 'mlly'
import packages from './list.js'

async function main () {
  for (const pkg of Object.values(packages)) {
    await ensureDependencies(pkg)
  }
}

async function ensureDependencies (pkg) {
  const descriptorPath = resolve(__dirname, '..', pkg, 'package.json')
  const descriptor = require(descriptorPath)
  const files = await getESMFiles(pkg)
  const external = new Set()
  for (const file of files) {
    const src = await fs.readFile(path.join(file.dir, file.path), 'utf8')
    for (const ei of findStaticImports(src).filter((i) => {
      return !i.specifier.startsWith('.') && 
        !i.specifier.startsWith('node:') && 
        !i.specifier.startsWith('@/')
      })
      .map(i => extractName(i.specifier))
    ) {
      external.add(ei)
    }
    for (const match of findRequires(src)) {
      external.add(extractName(match[1]))
    }
  }
  const pkgDeps = descriptor.dependencies ?? {}
  const pkgDevDeps = descriptor.devDependencies ?? {}
  for (const dep of external) {
    if (!pkgDeps[dep] && !pkgDevDeps[dep]) {
      if (dep.startsWith('@clickmax')) {
        descriptor.dependencies[dep] = 'workspace:^'
      } else {
        const version = JSON.parse(await $`npm view ${dep} version --json`)
        if (dep === 'vitest') {
          descriptor.devDependencies[dep] = `^${version}`
        } else {
          descriptor.dependencies[dep] = `^${version}`
        }
      }
    }
  }
  const pgkPath = resolve(__dirname, '..', pkg)
  const fileList = fs
    .readdirSync(pgkPath)
    .filter(_ => !_.match(/(node_modules)|(\.DS_Store)|(package\.json)|(\.env)|test/))
  descriptor.files = fileList.map((f) => {
    if (fs.lstatSync(join(pgkPath, f)).isDirectory()) {
      return `${f}/*`
    } else {
      return f
    }
  })
  descriptor.private = undefined
  descriptor.publishConfig = {
    registry: 'https://packages.clickmax.io',
    access: 'restricted',
  }
  await fs.writeFile(descriptorPath, JSON.stringify(descriptor, null, 2))
}

async function getESMFiles (pkg) {
  const dir = resolve(__dirname, '..', pkg)
  const files = []
  const sliceAt = dir.length + (dir.endsWith('/') ? 0 : 1)
  for await (const match of klaw(dir, { 
    filter: item => !item.includes('node_modules')
  })) {
    const pathEntry = match.path.slice(sliceAt)
    if (!match.path.match(/\.m?js$/)) {
      continue
    }
    if (pathEntry === '') {
      continue
    }
    files.push({ dir, stats: match.stats, path: pathEntry })
  }
  return files
}

function findRequires (s) {
  return s.matchAll(/require\(['"]([^'"]+?)['"]\)/g)
}

function extractName (specifier) {
  return specifier.startsWith('@')
    ? specifier.split('/').slice(0, 2).join('/')
    : specifier.split('/')[0]
}

await main()
