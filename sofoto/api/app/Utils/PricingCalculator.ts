import { DateTime } from 'luxon'

import Pricing from 'App/Models/Pricing'

interface GroupCalculation {
  $extras: {
    images: string
    total: number
  }
  event: {
    occurredAt: DateTime
  }
}

interface EventCalculation {
  $extras: {
    images: string
    group: string | null
  }
  event: {
    occurredAt: DateTime
  }
}

export class PricingCalculator {
  constructor(private pricing: Pricing) {}

  public getBasePrice(takenAt?: Date): number {
    if (!takenAt) {
      return this.pricing.normalPrice
    }

    const daysSincePhoto = Math.abs(DateTime.fromJSDate(takenAt).diffNow('days').days)

    if (daysSincePhoto >= 60) {
      return this.pricing.sixtyDaysPrice
    }

    if (daysSincePhoto >= 21) {
      return this.pricing.thirtyDaysPrice
    }

    return this.pricing.normalPrice
  }

  public getGroupPrice(
    groupSize: number,
    takenAt?: Date,
    type?: 'combo' | 'individual'
  ): {
    price: number
    originalPrice: number
  } {
    if (!takenAt) {
      return {
        price: this.priceWithDiscount(this.pricing.normalPrice, groupSize),
        originalPrice: this.pricing.normalPrice * groupSize,
      }
    }

    const daysSincePhoto = Math.abs(DateTime.fromJSDate(takenAt).diffNow('days').days)

    if (daysSincePhoto >= 60) {
      return {
        price: this.priceWithDiscount(this.pricing.sixtyDaysPrice, groupSize, type),
        originalPrice: this.pricing.sixtyDaysPrice * groupSize,
      }
    }

    if (daysSincePhoto >= 21) {
      return {
        price: this.priceWithDiscount(this.pricing.thirtyDaysPrice, groupSize, type),
        originalPrice: this.pricing.thirtyDaysPrice * groupSize,
      }
    }

    return {
      price: this.priceWithDiscount(this.pricing.normalPrice, groupSize, type),
      originalPrice: this.pricing.normalPrice * groupSize,
    }
  }

  /**
   * Calcula o valor final aplicando descontos progressivos conforme o tamanho do grupo
   */
  private priceWithDiscount(
    basePrice: number,
    groupSize: number,
    type?: 'combo' | 'individual'
  ): number {
    if (groupSize <= 1) return basePrice

    if (type === 'combo') {
      basePrice *= groupSize
    }

    if (groupSize === 2 && this.pricing.twoImagesPercentage) {
      return this.applyPercentageDiscount(basePrice, this.pricing.twoImagesPercentage)
    }

    if (groupSize === 3 && this.pricing.threeImagesPercentage) {
      return this.applyPercentageDiscount(basePrice, this.pricing.threeImagesPercentage)
    }

    if (groupSize === 4 && this.pricing.fourImagesPercentage) {
      return this.applyPercentageDiscount(basePrice, this.pricing.fourImagesPercentage)
    }

    if (groupSize === 5 && this.pricing.fiveImagesPercentage) {
      return this.applyPercentageDiscount(basePrice, this.pricing.fiveImagesPercentage)
    }

    if (groupSize >= 6 && this.pricing.sixImagesPercentage) {
      return this.applyPercentageDiscount(basePrice, this.pricing.sixImagesPercentage)
    }

    return basePrice
  }

  private applyPercentageDiscount(price: number, discountPercent: number): number {
    const discountAmount = price * (discountPercent / 100)

    return price - discountAmount
  }

  public calculateOrderTotal(
    groups: GroupCalculation[],
    imagesByEvent: EventCalculation[]
  ): number {
    let orderTotal = 0
    const processedImageIds = new Set()

    groups.forEach((group) => {
      const imageIds = group.$extras.images.split(',')

      imageIds.forEach((id) => processedImageIds.add(id))
      const value = this.getGroupPrice(group.$extras.total, group.event.occurredAt.toJSDate())

      orderTotal += value.price * group.$extras.total
    })

    imagesByEvent.forEach((event) => {
      const imageIds = event.$extras.images.split(',')
      const unprocessedImages = imageIds.filter((id) => !processedImageIds.has(id))
      const value = this.getGroupPrice(
        event.$extras.group ? unprocessedImages.length : 1,
        event.event.occurredAt.toJSDate()
      )

      orderTotal += value.price * unprocessedImages.length
    })

    return orderTotal
  }
}
