import { CloudFrontClient } from '@aws-sdk/client-cloudfront'
import { S3Client } from '@aws-sdk/client-s3'
import { tp } from '@clickmax/api-utils'
import 'fastify'
import { StorageDrive } from './drive.js'
import type { StoragePluginOptionsSchema } from './options.js'

export type StorageS3 = {
  avatars: StorageDrive
  projects: StorageDrive
}

declare module 'fastify' {
  interface FastifyInstance {
    s3: StorageS3
  }
}

export const storagePlugin = tp<StoragePluginOptionsSchema>(
  async (app, options) => {
    const { s3Client, cfClient, storage } = createStorageS3(options)

    app.decorate('s3', storage)

    app.addHook('onClose', async () => {
      s3Client.destroy()
      cfClient.destroy()
    })
  },
  {
    name: '@clickmax/storage',
    fastify: '5.x',
    dependencies: ['@fastify/sensible'],
  },
)

export function createStorageS3(options: StoragePluginOptionsSchema) {
  const s3Client = new S3Client({
    credentials: {
      accessKeyId: options.CLICKMAX_LIB_S3_KEY,
      secretAccessKey: options.CLICKMAX_LIB_S3_SECRET,
    },
    region: options.CLICKMAX_LIB_S3_REGION,
    endpoint: options.CLICKMAX_LIB_S3_ENDPOINT,
  })

  const cfClient = new CloudFrontClient({
    credentials: {
      accessKeyId: options.CLICKMAX_LIB_S3_KEY,
      secretAccessKey: options.CLICKMAX_LIB_S3_SECRET,
    },
    region: options.CLICKMAX_LIB_S3_REGION,
    endpoint: options.CLICKMAX_LIB_S3_ENDPOINT,
  })

  const storage: StorageS3 = {
    projects: new StorageDrive(
      {
        bucket: options.CLICKMAX_LIB_S3_PROJECTS,
        distributionId: options.CLICKMAX_LIB_S3_PROJECTS_DISTRIBUTION_ID,
        s3Url: options.CLICKMAX_LIB_S3_ENDPOINT,
        cloudfrontUrl: options.CLICKMAX_LIB_S3_PROJECTS_URL,
      },
      s3Client,
      cfClient,
    ),
    avatars: new StorageDrive(
      {
        bucket: options.CLICKMAX_LIB_S3_AVATARS,
        s3Url: options.CLICKMAX_LIB_S3_ENDPOINT,
      },
      s3Client,
      cfClient,
    ),
  }

  return { s3Client, cfClient, storage }
}
