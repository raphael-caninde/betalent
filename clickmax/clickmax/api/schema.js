import '@clickmax/environment'

import { existsSync } from 'node:fs'
import { execSync } from 'node:child_process'

if (env.CLICKMAX_ENV !== 'dev') {
  console.log('it only supports dev environment')
  process.exit(1)
}

const command = process.argv[2]

function generateSql() {
  const dbFile = `../${env.CLICKMAX_LIB_DB_DATABASE}.db`

  if (!existsSync(dbFile)) {
    console.log(`file ${dbFile} does not exist`)
    process.exit(1)
  }

  execSync(`sqlite3 ${dbFile} .schema > schema.sql`)
  console.log('sql schema generated successfully on api/schema.sql')
}

function generateDbml() {
  if (!existsSync('schema.sql')) {
    generateSql()
  }

  execSync('sql2dbml schema.sql --postgres -o schema.dbml')
  console.log('dbml schema generated successfully on api/schema.dbml')
}

function generateDoc() {
  if (!existsSync('schema.dbml')) {
    generateDbml()
  }

  process.env.DBDOCS_TOKEN = env.CLICKMAX_API_DBDOCS_TOKEN
  console.log(execSync('dbdocs build schema.dbml --project=clickmax --password=123456aB!').toString())
}

if (command === 'sql') {
  generateSql()
  process.exit(0)
}

if (command === 'dbml') {
  generateDbml()
  process.exit(0)
}

if (command === 'doc') {
  generateDoc()
  process.exit(0)
}
