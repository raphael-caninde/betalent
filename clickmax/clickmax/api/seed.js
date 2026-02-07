import { getServer } from './standalone.js'
import falso from '@ngneat/falso'
import Factories from '@bilhon/factories'
import { join } from 'node:path'
import { writeFileSync, existsSync } from 'node:fs'

const command = process.argv[2]

if (command === 'run') {
  const seedFiles = process.argv.slice(3)

  if (!seedFiles.length) {
    console.log('you must specify the seed files, run:')
    console.log('pnpm seed run [fileA.js, fileB.js, ...]')
    process.exit(1)
  }

  console.log('\nRunning seeds...\n')

  const app = await getServer()
  await app.register(Factories, {
    useModels: true,
  })
  app.decorate('falso', falso)

  await app.db.tx(async(transaction) => {
    for await (const file of seedFiles) {
      const seedFile = await import(`./seeds/${file}`)

      if (!seedFile.handle) {
        console.log(`your file ${file} must have a handle function`)
        process.exit(1)
      }

      await seedFile.handle(app, transaction)
      console.log(`${file} completed!`)
    }
  })

  process.exit(0)
}

if (command === 'new') {
  if (!process.argv[3]) {
    console.log('you must specify the seed file, run:')
    console.log('pnpm seed new fileA')
    process.exit(1)
  }

  const file = join(process.argv[1], '..', 'seeds', `${process.argv[3].replace(/(\.mjs)|(\.cjs)|(\.js)/g, '')}.js`)

  if (existsSync(file)) {
    console.log(`file ${file} already exists`)
    process.exit(1)
  }

  const str = `export async function handle (scope, transaction) {
  const data = scope.factories.User.createMany({
    length: 10,
    useModel: false
  })

  await scope.models.User.query(transaction).insertMany(data).run()
}
`

  writeFileSync(file, str)

  console.log(`File created: ${file}`)

  process.exit(0)
}
