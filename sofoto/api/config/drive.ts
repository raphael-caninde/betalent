/**
 * Config source: https://git.io/JBt3o
 *
 * Feel free to let us know via PR, if you find something broken in this config
 * file.
 */

import { driveConfig } from '@adonisjs/core/build/config'
import Application from '@ioc:Adonis/Core/Application'
import Env from '@ioc:Adonis/Core/Env'

export default driveConfig({
  disk: Env.get('DRIVE_DISK'),

  disks: {
    local: {
      driver: 'local',
      visibility: 'public',
      root: Application.publicPath('images'),
      serveFiles: true,
      basePath: '/images',
    },
    certificates: {
      driver: 'local',
      visibility: 'public',
      root: Application.appRoot + '/../certificates',
      serveFiles: true,
      basePath: '/certificates',
    },
    localCart: {
      driver: 'local',
      visibility: 'public',
      root: Application.publicPath('v2/manualImages'),
      serveFiles: true,
      basePath: '/v2/manualImages',
    },
    preview: {
      driver: 's3',
      visibility: 'public',
      key: Env.get('S3_KEY'),
      secret: Env.get('S3_SECRET'),
      region: Env.get('S3_REGION'),
      bucket: Env.get('S3_BUCKET_PREVIEW'),
      endpoint: Env.get('S3_ENDPOINT'),
    },
    treated: {
      driver: 's3',
      visibility: 'private',
      key: Env.get('S3_KEY'),
      secret: Env.get('S3_SECRET'),
      region: Env.get('S3_REGION'),
      bucket: Env.get('S3_BUCKET_TREATED'),
      endpoint: Env.get('S3_ENDPOINT'),
    },
    watermark: {
      driver: 's3',
      visibility: 'public',
      key: Env.get('S3_KEY'),
      secret: Env.get('S3_SECRET'),
      region: Env.get('S3_REGION'),
      bucket: Env.get('S3_BUCKET_WATERMARK'),
      endpoint: Env.get('S3_ENDPOINT'),
    },
    profile: {
      driver: 's3',
      visibility: 'public',
      key: Env.get('S3_KEY'),
      secret: Env.get('S3_SECRET'),
      region: Env.get('S3_REGION'),
      bucket: Env.get('S3_BUCKET_PROFILE'),
      endpoint: Env.get('S3_ENDPOINT'),
    },
  },
})
