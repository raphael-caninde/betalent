import Drive from '@ioc:Adonis/Core/Drive'
import { DateTime } from 'luxon'
import randomstring from 'randomstring'
import { ExifParserFactory } from 'ts-exif-parser'
import { v4 as uuidv4 } from 'uuid'

import { ItemType } from 'App/Models/ClientCart'
import Event from 'App/Models/Event'
import Image from 'App/Models/Image'
import Pricing from 'App/Models/Pricing'
import Product from 'App/Models/Product'

import { PricingCalculator } from './PricingCalculator'

type CartItemType = {
  id?: string
  type?: string
  groupId?: string
  value?: number
  eventImages?: {
    eventId: number
    imagesId: Array<number>
  }
  productId?: number
  productManualImage?: string
  productImageId?: number
}

interface CartImage {
  id: number
  group: string | null
  takenAt: DateTime
}

interface CartImageItem {
  preview?: string
  previewLink?: string
  groupId?: string
  id: string
  value: number
  originalValue: number
  type: 'combo' | 'image'
  eventType: string
  eventImages: {
    eventId: number
    imagesId: number[]
  }
}

interface PhysicalItem {
  id: string
  productId: number
  productImageId: number
  productManualImage: string
  product: Product
  formattedImage: string | Image[]
}

interface DigitalItem {
  id: string
  value: number
  type: string
}

type CartItems = {
  image: CartImageItem[]
  physical: PhysicalItem[]
  digital: DigitalItem[]
}

export async function InsertItemInCart(
  item: CartItemType,
  actualCart: CartItems,
  itemType: ItemType
): Promise<CartItems> {
  const actualCartJson = typeof actualCart === 'string' ? JSON.parse(actualCart) : actualCart

  if (itemType === 'physical') {
    actualCartJson[itemType].push({ id: uuidv4(), ...item })
  }

  if (itemType === 'image') {
    const actualImages = actualCartJson.image.flatMap((image) =>
      image.eventImages.imagesId.map((id) => id)
    )

    const imageAlreadyInCart = item.eventImages?.imagesId.find((id) => actualImages.includes(id))

    if (imageAlreadyInCart) {
      if (item.type === 'combo') {
        actualCartJson.image = actualCartJson.image.filter((cartItem) => {
          return !item.eventImages!.imagesId.includes(cartItem.eventImages!.imagesId[0])
        })
      } else {
        throw new Error('Image already in cart')
      }
    }
    const event = await Event.query()
      .where('id', item.eventImages!.eventId)
      .preload('secondaryEvents')
      .firstOrNotFound()

    const newImageId = uuidv4()

    actualCartJson.image.push({ ...item, id: newImageId, eventType: event.type })
    const cartImages = await Image.query().whereIn(
      'id',
      actualCartJson.image.map((img) => img.eventImages.imagesId[0])
    )

    actualCartJson.image = await CalculateCartPrices(actualCartJson, event, cartImages)
  }

  return actualCartJson
}

export async function removeItemFromCart(
  item: CartItemType,
  actualCart: CartItems,
  itemType: ItemType
): Promise<CartItems> {
  if (itemType === 'physical') {
    actualCart.physical = actualCart.physical.filter((prod) => prod.id !== item.id)

    return actualCart
  }

  if (itemType === 'image') {
    const itemCart = actualCart.image.find((image) => image.id === item.id)

    if (!itemCart) {
      return actualCart
    }
    const event = await Event.query()
      .where('id', itemCart.eventImages!.eventId)
      .preload('secondaryEvents')
      .firstOrNotFound()

    actualCart.image = actualCart.image.filter((itemCart: CartItemType) => itemCart.id !== item.id)

    const cartImages = await Image.query().whereIn(
      'id',
      actualCart.image.map((img) => img.eventImages.imagesId[0])
    )

    actualCart.image = (await CalculateCartPrices(
      actualCart,
      event,
      cartImages
    )) as CartItems['image']
  }

  return actualCart
}

export async function FormatPhysicalProducts(items: CartItems): Promise<CartItems> {
  const actualCartJson = items

  if (actualCartJson.physical?.length === 0) {
    return items
  }
  const formattedItems: Array<{
    id: string
    productId: number
    productImageId: number
    productManualImage: string
    product: Product
    formattedImage: string | Image[]
  }> = []

  for await (const item of actualCartJson.physical!) {
    const product = await Product.query().where('id', item.productId).firstOrNotFound()
    const image = item.productImageId
      ? await Image.query().where('id', item.productImageId)
      : await Drive.use('localCart').getUrl(item.productManualImage)

    item.product = product
    item.formattedImage = image
    formattedItems.push({ ...item })
  }
  actualCartJson.physical = formattedItems

  return actualCartJson
}

export async function CalculateCartPrices(
  actualCartJson: CartItems,
  event: Event,
  cartImages: CartImage[]
): Promise<CartImageItem[]> {
  const newCartJson: CartImageItem[] = []
  const pricing = await Pricing.query().where('teamId', event.teamId).firstOrNotFound()
  const calculator = new PricingCalculator(pricing)

  // For combo type images
  actualCartJson.image
    .filter((image) => image.type === 'combo')
    .forEach((image) => {
      const firstImage = cartImages.find((img) => img.id === image.eventImages.imagesId[0])

      if (!firstImage) {
        throw new Error('Image not found')
      }

      const comboLength = image.eventImages.imagesId.length
      const value = calculator.getGroupPrice(comboLength, firstImage.takenAt.toJSDate(), 'combo')

      newCartJson.push({
        ...image,
        id: uuidv4(),
        value: Number(value.price),
        originalValue: Number(value.originalPrice),
        type: 'combo',
        eventType: event.type,
      })
    })

  // For individual images
  await Promise.all(
    actualCartJson.image
      .filter((image) => image.type === 'image')
      .map(async (image) => {
        const firstImage = cartImages.find((img) => img.id === image.eventImages.imagesId[0])
        const groupSize = cartImages.filter((img) => img.group === image.groupId).length

        if (!firstImage) {
          throw new Error('Image not found')
        }

        const value = calculator.getGroupPrice(
          groupSize === 0 ? 1 : groupSize,
          firstImage.takenAt.toJSDate(),
          'individual'
        )

        newCartJson.push({
          ...image,
          id: uuidv4(),
          value: Number(value.price),
          originalValue:
            groupSize === 0 ? Number(value.originalPrice) : Number(value.originalPrice / groupSize),
          type: 'image',
          eventType: event.type,
        })
      })
  )

  return newCartJson
}

export async function FormatImages(items: CartItems): Promise<CartItems> {
  if (!items.image?.length) {
    return items
  }

  const images = await Image.query().whereIn(
    'id',
    items.image.flatMap((image) => image.eventImages.imagesId)
  )

  const event = await Event.query()
    .where('id', images[0].eventId)
    .preload('secondaryEvents')
    .firstOrNotFound()

  const calculatedItems = await CalculateCartPrices(items, event, images)

  const formattedItems = calculatedItems.map((item) => ({
    ...item,
    preview: images.find((image) => item.eventImages.imagesId[0] === image.id)?.previewLink,
  }))

  return {
    ...items,
    image: formattedItems,
  }
}

export async function UploadProductImage(productImage: string, orderId: number) {
  const imageName = `${randomstring.generate(20)}.png`

  const oldImage = await Drive.use('localCart').get(productImage)
  const image = ExifParserFactory.create(oldImage).parse()

  await Drive.use('treated').put(`order_${orderId}/${imageName}`, oldImage)

  return {
    imageUrl: `order_${orderId}/${imageName}`,
    imageName: productImage,
    imageTakenAt: image.tags!.DateTimeOriginal!,
  }
}

export function calculateProgressiveDiscount(
  pricing: Pricing,
  groupSize: number,
  takenAt?: Date
): number {
  const calculator = new PricingCalculator(pricing)

  return calculator.getGroupPrice(groupSize, takenAt).price
}
