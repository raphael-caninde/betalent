import packages from './list.js'

async function main () {
  const filter = getFilter()
  for (let [pkg, pkgPath] of Object.entries(packages)) {
    if (filter && !pkg.includes(filter)) {
      continue
    }
      
    pkgPath = path.resolve(__dirname, '..', pkgPath)
    await $`dotenv -e ../.env pnpm publish -C ${pkgPath}`
  }
}

function getFilter () {
  let next = false
  for (const frag of process.argv) {
    if (next) {
      return frag
    }
    if (frag.startsWith('--pkg')) {
      if (frag.startsWith('--pkg=')) {
        return frag.replace('--pkg=', '')
      }
      next = true
    }
  }
}

await main()
