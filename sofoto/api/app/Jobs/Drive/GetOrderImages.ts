import Bull, { Job, JobContract } from '@ioc:Rocketseat/Bull'

import { DriveGetOrderImagesJobType, DriveProcessImageJobType } from 'App/JobsTypes/JobsTypes'
import GoogleAuth from 'App/Models/GoogleAuth'
import OrderImage from 'App/Models/OrderImage'

import ProcessImage from './ProcessImage'

export default class DriveGetOrderImages implements JobContract {
  public key = 'DriveGetOrderImages'

  public async handle(job: Job<DriveGetOrderImagesJobType>) {
    const {
      data: { rootFolderId, googleAuthId },
    } = job

    const googleAuth = await GoogleAuth.find(googleAuthId)

    if (!googleAuth) {
      throw new Error('Google Auth credentials not found')
    }

    const paidOrderImages = await OrderImage.query()
      .select('order_images.id', 'order_images.order_id', 'images.taken_at', 'images.code')
      .innerJoin('orders', 'orders.id', 'order_images.order_id')
      .innerJoin('images', 'images.id', 'order_images.image_id')
      .where('orders.status', 'paid')
      .where('orders.type', 'images')
      .whereNull('treatedLink')

    for (const paidImage of paidOrderImages) {
      Bull.add<DriveProcessImageJobType>(new ProcessImage().key, {
        rootFolderId,
        file: {
          id: paidImage.id,
          orderId: paidImage.orderId,
          code: paidImage.$extras.code,
          takenAt: paidImage.$extras.taken_at.toISOString(),
        },
        googleAuthId: googleAuth.id,
      })
    }

    return paidOrderImages.length
  }
}
