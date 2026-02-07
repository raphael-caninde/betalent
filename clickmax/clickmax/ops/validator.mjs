import { readdirSync, readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const manifestPaths = {
  'accounts.yml': [['web', 'accounts']],
  'page-server.yml': [['web', 'front']],
  'events.yml': [['web', 'events']],
  'web.yml': [['web', 'user'], ['api']],
  'webhooks.yml': [['web', 'webhooks']],
  'workers.yml': [['wrk']],
}

const __dirname = dirname(fileURLToPath(import.meta.url))
const basePath = resolve(__dirname, '..', '.github', 'workflows')
const actions = readdirSync(basePath).filter(name => name in manifestPaths)
const errors = {}

for (const action of actions) {
  const actionPath = resolve(basePath, action)
  const content = readFileSync(actionPath, { encoding: 'utf8' })
  const matches = [...content.matchAll(/--build-arg (\w*)/g)]
  const actionEnvs = matches.map(([, key]) => key)

  let dockerfilePath
  let dockerfileEnvs
  if (/docker image build/g.test(content)) {
    const dockerfile = /\-f\s(\S*)\s\\/g.exec(content)?.[1] || 'Dockerfile'
    dockerfilePath = resolve(__dirname, '..', dockerfile)
    dockerfileEnvs = readFileSync(dockerfilePath, 'utf8')
      .trim().split(/\r?\n/g)
    dockerfileEnvs = dockerfileEnvs.slice(dockerfileEnvs.indexOf('ARG \\') + 1)
    dockerfileEnvs = dockerfileEnvs.slice(0, dockerfileEnvs.indexOf(''))
    dockerfileEnvs = dockerfileEnvs.map(d => d.replace('\\', '').trim())
  }

  for (const manifestPath of manifestPaths[action]) {
    const envs = readFileSync(resolve(__dirname, '..', ...manifestPath, '.env.manifest'), 'utf8')
      .trim().split(/\r?\n/g).map(s => s.trim())

    if (actionEnvs.length) {
      for (const prop of envs) {
        if (!actionEnvs.includes(prop)) {
          if (!errors[actionPath]) {
            errors[actionPath] = []
          }
          errors[actionPath].push(prop)
        }
      }
      for (const prop of envs) {
        if (!dockerfileEnvs.includes(prop)) {
          if (!errors[dockerfilePath]) {
            errors[dockerfilePath] = []
          }
          errors[dockerfilePath].push(prop)
        }
      }
    }
  }
}

const missingEnvs = Object.entries(errors)
if (missingEnvs.length) {
  for (const [actionPath, envs] of missingEnvs) {
    console.log(`\nMissing required envs on ${actionPath}`)
    console.log('  -', envs.join('\n  - '))
  }

  console.log('\n')
  throw new Error('Missing required envs')
}

console.log('All envs up to date!')
