import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import Content from 'App/Models/Content'
import Drive from '@ioc:Adonis/Core/Drive'
import randomstring from 'randomstring'

export default class ContentImagesSeeder extends BaseSeeder {
  public async run() {
    const contents = await Content.query().exec()

    for (const content of contents) {
      if (content.description.includes('ckfinder') && !content.description.includes('ngrok')) {
        const contentDescriptionOriginal = content.description
        const descriptionFirstHalf = contentDescriptionOriginal.split('src="')
        const contentDesciptionPrefix = descriptionFirstHalf[0] + 'src="'
        const descriptionSecondHalf = descriptionFirstHalf[1].split('.png')
        const contentDesciptionSufix = descriptionSecondHalf[1]
        const contentDesciptionURL = decodeURIComponent(
          descriptionSecondHalf[0].replace('ckfinder/userfiles/', '') + '.png'
        )

        const contents = await Drive.use('content').get(contentDesciptionURL)

        const s3 = Drive.use('s3')

        const imageName = randomstring.generate() + '.png'
        await s3.put(imageName, contents)

        const imagePath = (await s3.exists(imageName))
          ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
          : contentDescriptionOriginal

        const contentDesciption = contentDesciptionPrefix + imagePath + contentDesciptionSufix

        content.description = contentDesciption
        await content.save()
      } else if (content.description.includes('ngrok')) {
        const contentDescriptionOriginal = content.description
        const descriptionFirstHalf = contentDescriptionOriginal.split('src="')
        const contentDesciptionPrefix = descriptionFirstHalf[0] + 'src="'
        const descriptionSecondHalf = descriptionFirstHalf[1].split('.png')
        const contentDesciptionSufix = descriptionSecondHalf[1]
        const contentDesciptionURL = decodeURIComponent(
          descriptionSecondHalf[0].replace(
            'https://c864-177-22-166-79.sa.ngrok.io/ckfinder/userfiles/',
            ''
          ) + '.png'
        )

        const contents = await Drive.use('content').get(contentDesciptionURL)

        const s3 = Drive.use('s3')

        const imageName = randomstring.generate() + '.png'
        await s3.put(imageName, contents)

        const imagePath = (await s3.exists(imageName))
          ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
          : contentDescriptionOriginal

        const contentDesciption = contentDesciptionPrefix + imagePath + contentDesciptionSufix

        content.description = contentDesciption
        await content.save()
      }
    }

    console.log('ContentImagesSeeder finished.')
  }
}
