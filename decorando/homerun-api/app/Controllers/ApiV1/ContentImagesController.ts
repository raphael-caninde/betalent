import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Drive from '@ioc:Adonis/Core/Drive'
import ContentImageValidator from 'App/Validators/ContentImages/ContentImageValidator'
import randomstring from 'randomstring'
export default class ContentImagesController {
  public async store({ request, response }: HttpContextContract) {
    const { image } = await request.validate(ContentImageValidator)

    let imageName = randomstring.generate() + '.png'

    await image.moveToDisk('', { name: imageName }, 's3')

    const imageUploaded = (await Drive.use('s3').exists(imageName))
      ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(imageName)}`
      : ''

    return response.ok({ location: imageUploaded })
  }
}
