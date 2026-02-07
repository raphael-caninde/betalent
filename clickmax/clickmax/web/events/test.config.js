import '@clickmax/environment'
import { getServer } from '.'

export default async function() {
  console.log('Running migrations')
  console.time('Migrations completed')

  try {
    process.argv.push('--undo', '--apply', '--noExit')
    await getServer()
  } catch (error) {
    console.log(error)
    throw error
  }
  console.timeEnd('Migrations completed')
}
