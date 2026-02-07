import fs from 'fs'

import Application from '@ioc:Adonis/Core/Application'

const jobs: string[] = []

const getFolder = (folder = '') => fs.readdirSync(Application.makePath(`app/Jobs/${folder}`))

const folders = getFolder()

for (const folder of folders) {
  const files = getFolder(folder)
  const fileExt = /(\.js)|(\.ts)/

  for (const file of files) {
    if (file.match(fileExt)) {
      if (file.match(/(\.js$)|(\.ts$)/)) {
        jobs.push(`App/Jobs/${folder}/${file.replace(fileExt, '')}`)
      }
    } else {
      throw Error(
        `File (app/Jobs/${folder}/${file}) not follow the pattern app/Jobs/[group]/[job].ts`
      )
    }
  }
}

export default jobs
