import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import PromotionalLandingPage from 'App/Models/PromotionalLandingPage'
import { StoreValidator, UpdateValidator } from 'App/Validators/ApiV1/PromotionalLP/Validator'
import Drive from '@ioc:Adonis/Core/Drive'
import { AdminPaginateValidator } from 'App/Validators/admins/AdminValidator'

export default class Controller {
  public async index({ response, request }: HttpContextContract) {
    const { search, page, limit } = await request.validate(AdminPaginateValidator)

    const promotionalLP = await PromotionalLandingPage.query()
      .if(search, (builder) => builder.whereILike('promotionalTitle', `%${search}%`))
      .paginate(page, limit)

    return response.ok(promotionalLP)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const promotionalLP = await PromotionalLandingPage.query()
      .preload('class')
      .where('id', id)
      .firstOrNotFound()

    return response.ok(promotionalLP)
  }

  public async store({ request, response }: HttpContextContract) {
    const {
      classId,
      promotionalImage,
      promotionalTitle,
      promotionalSubtitle,
      promotionalText,
      promotionalButtonText,
      promotionalRdStationTag,
    } = await request.validate(StoreValidator)

    await promotionalImage.moveToDisk('', { name: promotionalImage.clientName }, 's3')

    const imageURL = (await Drive.use('s3').exists(promotionalImage.clientName))
      ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(
          promotionalImage.clientName
        )}`
      : undefined

    await PromotionalLandingPage.query().where('isActive', true).update({ isActive: false })

    const promotionalLP = await PromotionalLandingPage.create({
      classId,
      promotionalTitle,
      promotionalText,
      promotionalSubtitle,
      promotionalButtonText,
      promotionalRdstationTag: promotionalRdStationTag,
      promotionalImage: imageURL,
    })

    return response.created(promotionalLP)
  }

  public async update({ response, request }: HttpContextContract) {
    const { id } = request.params()
    const { classId, promotionalImage, promotionalTitle, promotionalSubtitle, promotionalText } =
      await request.validate(UpdateValidator)

    await promotionalImage?.moveToDisk('', { name: promotionalImage.clientName }, 's3')

    const imageURL =
      promotionalImage?.clientName && (await Drive.use('s3').exists(promotionalImage.clientName))
        ? `https://s3.us-east-1.amazonaws.com${await Drive.use('s3').getUrl(
            promotionalImage.clientName
          )}`
        : undefined

    await PromotionalLandingPage.query()
      .where('id', id)
      .update({
        classId,
        promotionalTitle,
        promotionalText,
        promotionalSubtitle,
        ...(imageURL ? { promotionalImage: imageURL } : {}),
      })

    return response.noContent()
  }

  public async delete({ response, request }: HttpContextContract) {
    const { id } = request.params()

    await PromotionalLandingPage.query().where('id', id).delete()

    return response.noContent()
  }
}
