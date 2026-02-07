import AWS, { type AWSError } from 'aws-sdk'
import { Env } from './environment.js'

const configs: AWS.S3.ClientConfiguration | AWS.CloudFront.ClientConfiguration = {
  credentials: {
    accessKeyId: Env.AWS_ACCESS_KEY_ID,
    secretAccessKey: Env.AWS_SECRET_ACCESS_KEY,
  },
  region: Env.AWS_REGION,
}

if (Env.AWS_S3_ENDPOINT) {
  configs.endpoint = Env.AWS_S3_ENDPOINT
  configs.s3ForcePathStyle = true
}

const s3 = new AWS.S3(configs)
const cloudFront = new AWS.CloudFront(configs)

class Storage {
  private endpoint = Env.AWS_S3_ENDPOINT

  constructor(
    private bucket: string,
    private url?: string,
    private distributionId?: string,
  ) {}

  getUrl(location: string) {
    if (this.url) {
      return `${this.url}/${location}`
    }
    return `https://${this.bucket}.s3.amazonaws.com/${location}`
  }

  generateSignedUrl({ filename, mimetype }: { filename: string; mimetype: string }) {
    const url = s3.getSignedUrl('putObject', {
      Bucket: this.bucket,
      Key: filename,
      ContentType: mimetype,
      Expires: 300,
    })
    if (this.url) {
      return url.replace(`${this.endpoint}/${this.bucket}`, this.url)
    }
    return url
  }

  getSignedUrl(location: string) {
    if (!location.includes('encontrin')) return location
    const key = location.split('/').pop()?.split('?')[0]
    const url = s3.getSignedUrl('getObject', {
      Bucket: this.bucket,
      Key: key,
      Expires: 10800, // 3 hours in seconds
    })
    if (this.url) {
      return url.replace(`${this.endpoint}/${this.bucket}`, this.url)
    }
    return url
  }

  async invalidateFiles(paths: Array<string>) {
    if (!this.distributionId) {
      throw new Error('Distribution ID is required to invalidate files')
    }
    const data = await cloudFront
      .createInvalidation({
        DistributionId: this.distributionId,
        InvalidationBatch: {
          CallerReference: `${Date.now()}`,
          Paths: {
            Quantity: paths.length,
            Items: paths.map((path) => `/${path}`),
          },
        },
      })
      .promise()

    return data
  }

  async checkBucketExists() {
    try {
      await s3
        .headBucket({
          Bucket: this.bucket,
        })
        .promise()
      return true
    } catch (error) {
      if ((error as AWSError)?.statusCode === 404) {
        return false
      }
      throw error
    }
  }
}

export const storage = {
  user: new Storage(Env.AWS_S3_USERS_BUCKET, Env.AWS_S3_USERS_URL, Env.AWS_CLOUDFRONT_USERS_ID),
  chat: new Storage(Env.AWS_S3_CHATS_BUCKET, Env.AWS_S3_CHATS_URL, Env.AWS_CLOUDFRONT_CHATS_ID),
  event: new Storage(Env.AWS_S3_EVENTS_BUCKET, Env.AWS_S3_EVENTS_URL, Env.AWS_CLOUDFRONT_EVENTS_ID),
}
