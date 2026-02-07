import Redis from '@ioc:Adonis/Addons/Redis'
import Env from '@ioc:Adonis/Core/Env'
import axios from 'axios'

import Image from 'App/Models/Image'
// import Tag from 'App/Models/Tag'

interface NyckelResponse {
  labelName: string
  labelId: string
  confidence: number
}

export default class NyckelService {
  private static readonly NYCKEL_FUNCTION_ID = '3ht0lv4npq8d2chp'

  // private static readonly CONFIDENCE_THRESHOLD = 0.9

  // private static readonly PATTERNS = [
  //   /royal\s+enfield/i,
  //   /até\s+\d+cc/i,
  //   /cg-farol\s+novo/i,
  //   /cg-farol\s+quadrado\/redondo/i,
  //   /acima\s+\d+cc/i,
  //   /até\s+250cc/i,
  // ]

  public static async processImage(imageId: number): Promise<void> {
    const image = await Image.query().where('id', imageId).preload('event').first()

    if (
      !image
      // || image.status !== 'processing'
    ) {
      throw new Error(`Image ${imageId} not found or not in processing status`)
    }

    try {
      const token = await this.getToken()
      const imageUrl = `https://preview.sofoto.com.br/${image.previewLink}`

      const results = await this.postNyckel(imageUrl, token)

      await this.updateImageWithResults(image, results)
    } catch (error) {
      // image.status = 'pending'
      // await image.save()

      throw error
    }
  }

  private static async postNyckel(imageUrl: string, token: string): Promise<NyckelResponse[]> {
    const response = await axios.post(
      `${Env.get('NYCKEL_BASE_URL')}v1/functions/${this.NYCKEL_FUNCTION_ID}/invoke`,
      { data: imageUrl },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        timeout: 30000,
      }
    )

    const result = Array.isArray(response.data) ? response.data : [response.data]

    return result
  }

  private static async updateImageWithResults(
    image: Image,
    results: NyckelResponse[]
  ): Promise<void> {
    const aiTags = results.map((result) => result.labelName).join(', ')
    const maxConfidence = Math.max(...results.map((r) => r.confidence))

    image.aiTags = aiTags
    image.confidence = maxConfidence
    // image.status = 'completed_raw'

    // if (maxConfidence >= this.CONFIDENCE_THRESHOLD) {
    //   await this.syncImageTags(image, results)
    // }

    await image.save()
  }

  // private static extractTagsFromLabel(labelName: string): string[] {
  //   const tagTitles: string[] = []
  //   let remainingText = labelName

  //   for (const pattern of this.PATTERNS) {
  //     const match = remainingText.match(pattern)

  //     if (match) {
  //       tagTitles.push(match[0].trim())
  //       remainingText = remainingText.replace(pattern, '').trim()
  //     }
  //   }

  //   if (remainingText) {
  //     const remainingWords = remainingText.split(/\s+/).filter((word) => word.length > 0)

  //     tagTitles.push(...remainingWords)
  //   }

  //   return tagTitles
  // }

  // private static async syncImageTags(image: Image, results: NyckelResponse[]): Promise<void> {
  //   const teamId = image.event.teamId
  //   const tagTitles: string[] = []

  //   for (const result of results) {
  //     if (result.confidence >= this.CONFIDENCE_THRESHOLD) {
  //       const extractedTags = this.extractTagsFromLabel(result.labelName)

  //       tagTitles.push(...extractedTags)

  //       tagTitles.push(result.labelName)
  //     }
  //   }

  //   if (tagTitles.length === 0) return

  //   const uniqueTagTitles = [...new Set(tagTitles)]
  //   const existingTags = await Tag.query()
  //     .whereRaw(
  //       `UPPER(title) IN (${uniqueTagTitles
  //         .map((title) => `'${title.toUpperCase().replace("'", "\\'")}'`)
  //         .join(',')})`
  //     )
  //     .where('teamId', teamId)

  //   if (existingTags.length > 0) {
  //     await image.related('tags').sync(existingTags.map((tag) => tag.id))
  //   }
  // }

  private static async getToken(): Promise<string> {
    const token = await Redis.get('nyckel:token')

    if (!token) {
      throw new Error('Nyckel token not available.')
    }

    return token
  }
}
