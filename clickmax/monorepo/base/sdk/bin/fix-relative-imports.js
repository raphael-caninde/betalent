const path = require('node:path')
const fs = require('node:fs')

const generatedDir = path.join(process.cwd(), 'generated')

if (!fs.existsSync(generatedDir)) {
  console.error(`Directory ${generatedDir} does not exist.`)
  process.exit(1)
}

const files = fs.readdirSync(generatedDir)

for (const file of files) {
  const filePath = path.join(generatedDir, file)
  const content = fs.readFileSync(filePath, 'utf-8')

  const newContent = content
    .replaceAll("from './generated.schemas'", "from './generated.schemas.js'")
    .replaceAll("from './generated'", "from './generated.js'")
    .replaceAll("import { mutator } from 'fake-mutator'", '')

  if (newContent === content) {
    continue
  }

  fs.writeFileSync(filePath, newContent, 'utf-8')
}
