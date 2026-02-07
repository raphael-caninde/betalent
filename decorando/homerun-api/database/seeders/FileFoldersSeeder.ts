import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import LibraryFile from 'App/Models/LibraryFile'
import slugify from 'slugify'

export default class LibraryFileSeeder extends BaseSeeder {
  public async run() {
    const libraryFiles = await LibraryFile.query().preload('library').exec()

    if (libraryFiles[0].file.includes('/')) {
      console.log('Reverting LibraryFileSeeder changes...')

      for (const libraryFile of libraryFiles) {
        const originalFileName = libraryFile.file.split('/').pop()
        if (originalFileName) {
          libraryFile.file = originalFileName
          await libraryFile.save()
        }
      }

      console.log('LibraryFileSeeder changes reverted.')
    }
    console.log('Running LibraryFileSeeder...')

    for (const libraryFile of libraryFiles) {
      const library = libraryFile.library

      const libraryName = library.name.replace(/\./g, '').replace(/\(|\)/g, '').replace(/\//g, '-')
      const newFileName = `${slugify(libraryName, { lower: true })}/${libraryFile.file}`

      libraryFile.file = newFileName
      await libraryFile.save()
    }

    console.log('LibraryFileSeeder finished.')
  }
}
