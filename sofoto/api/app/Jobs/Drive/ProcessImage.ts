/* eslint-disable no-await-in-loop */
/* eslint-disable camelcase */
import { createWriteStream, existsSync, mkdirSync, readFileSync, unlinkSync } from 'fs'
import { pipeline } from 'stream/promises'

import Application from '@ioc:Adonis/Core/Application'
import Drive from '@ioc:Adonis/Core/Drive'
import { Job, JobContract } from '@ioc:Rocketseat/Bull'
import { DateTime } from 'luxon'

import { DriveProcessImageJobType } from 'App/JobsTypes/JobsTypes'
import GoogleAuth from 'App/Models/GoogleAuth'
import OrderImage from 'App/Models/OrderImage'
import GoogleDrive from 'App/Services/GoogleDrive/GoogleDrive'

export default class DriveProcessImage implements JobContract {
  public key = 'DriveProcessImage'

  public async handle(job: Job<DriveProcessImageJobType>) {
    const {
      data: { rootFolderId, file: dbFile, googleAuthId },
    } = job

    let googleDriveService = new GoogleDrive()

    const googleAuth = await GoogleAuth.find(googleAuthId)

    if (!googleAuth) {
      throw new Error('Google Auth credentials not found')
    }

    const updatedGoogleAuth = await googleDriveService.ensureValidToken(googleAuth)

    if (!updatedGoogleAuth) {
      throw new Error('Google Drive token expired and refresh failed')
    }

    googleDriveService = new GoogleDrive({
      access_token: googleAuth.accessToken,
      refresh_token: googleAuth.refreshToken,
      token_type: googleAuth.tokenType,
    })

    function extractCodeFromName(fileName: string) {
      const codeMatch = fileName.match(/(\d{4})(?=\.(jpg|jpeg|png|gif|bmp|webp)$)/i)

      const code = codeMatch ? codeMatch[1] : null

      return code
    }

    function extractDateFromMetadata(date?: string) {
      if (!date) {
        return null
      }

      try {
        const possibleFormats = [
          'yyyy:MM:dd HH:mm:ss',
          'yyyy-MM-dd HH:mm:ss',
          'yyyy/MM/dd HH:mm:ss',
        ]
        let parsedDate: DateTime | null = null

        for (const format of possibleFormats) {
          let dateStr = date

          if (format === 'yyyy-MM-dd HH:mm:ss') {
            let parts = date!.split(':')

            dateStr = parts[0] + '-' + parts[1] + '-' + parts.slice(2).join(':')
          } else if (format === 'yyyy/MM/dd HH:mm:ss') {
            let parts = date!.split(':')

            dateStr = parts[0] + '/' + parts[1] + '/' + parts.slice(2).join(':')
          }

          if (dateStr && typeof dateStr === 'string') {
            parsedDate = DateTime.fromFormat(dateStr, format)

            if (parsedDate && parsedDate.isValid) {
              return parsedDate
            }
          }
        }

        if (!parsedDate || !parsedDate.isValid) {
          return null
        }
      } catch (dateError) {
        return null
      }
    }

    async function downloadFileFromDrive(file: { id: string; name: string }) {
      const fileStream = await googleDriveService.downloadFile(file.id)

      if (!existsSync(Application.tmpPath())) {
        mkdirSync(Application.tmpPath(), { recursive: true })
      }
      const filePath = Application.tmpPath(file.name)
      const writeStream = createWriteStream(filePath)

      await pipeline(fileStream, writeStream)

      return filePath
    }

    async function uploadToS3(
      filePath: string,
      {
        orderId,
        fileName,
        orderImageId,
      }: { orderId: number; fileName: string; orderImageId: number },
      log: Job['log']
    ) {
      let success = false

      try {
        const s3KeyForOrder = `order_${orderId}/${fileName}`
        const fileBuffer = readFileSync(filePath)

        await Drive.use('treated').put(s3KeyForOrder, fileBuffer)

        await OrderImage.query().where('id', orderImageId).update({
          treatedLink: s3KeyForOrder,
        })

        success = true
      } catch (error) {
        log(error)
        success = false
      } finally {
        unlinkSync(filePath)
      }

      return success
    }

    const files = await googleDriveService.getFilesByCode(
      rootFolderId,
      dbFile.code,
      dbFile.takenAt.split('T')[0]
    )

    let success = false

    for (const file of files) {
      const code = extractCodeFromName(file.name)
      const takenAt = extractDateFromMetadata(file.takenAt)

      if (!code || !takenAt) {
        continue
      }

      if (dbFile.code === code && DateTime.fromISO(dbFile.takenAt).equals(takenAt)) {
        const path = await downloadFileFromDrive(file)

        success = await uploadToS3(
          path,
          {
            orderImageId: dbFile.id,
            orderId: dbFile.orderId,
            fileName: file.name,
          },
          job.log
        )

        await googleDriveService.deleteFile(file.id)
      }
    }

    return {
      files: files.length,
      success,
    }
  }
}
