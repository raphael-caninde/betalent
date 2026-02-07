import { Env } from '@shared/lib/environment.js'
import AWS, { type AWSError } from 'aws-sdk'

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
  user: new Storage(Env.AWS_S3_BUCKET_USER, Env.AWS_S3_URL_USER, Env.AWS_CLOUDFRONT_USER_ID),
  organization: new Storage(
    Env.AWS_S3_BUCKET_ORGANIZATION,
    Env.AWS_S3_URL_ORGANIZATION,
    Env.AWS_CLOUDFRONT_ORGANIZATION_ID,
  ),
}
