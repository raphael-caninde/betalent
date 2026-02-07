import AWS, { type AWSError } from 'aws-sdk'

const { env } = useRuntimeConfig()

const configs: AWS.S3.ClientConfiguration = {
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  },
  region: env.AWS_REGION,
}

const s3Config: AWS.S3.ClientConfiguration = { ...configs }

if (env.AWS_S3_ENDPOINT) {
  s3Config.endpoint = new AWS.Endpoint(env.AWS_S3_ENDPOINT)
  s3Config.s3ForcePathStyle = true
}
const s3 = new AWS.S3(s3Config)

const cloudFront = new AWS.CloudFront(configs)

class Storage {
  constructor(
    private bucket: string,
    private url?: string,
    private distributionId?: string,
  ) {}

  getPublicUrl(key: string): string {
    return this.url ? `${this.url}/${this.bucket}/${key}` : `https://${this.bucket}.s3.amazonaws.com/${key}`
  }

  generateSignedUrl(key: string, mimetype?: string, expiresInSec: number = 300): string {

    
    const params: AWS.S3.Types.PutObjectRequest = {
      Bucket: this.bucket,
      Key: key,
      Expires: expiresInSec,
      ACL: 'public-read',
    }
    if (mimetype) params.ContentType = mimetype

    let signed = s3.getSignedUrl('putObject', params)

    if (this.url && env.AWS_S3_ENDPOINT) {
      signed = signed.replace(`${env.AWS_S3_ENDPOINT}`, this.url);
    }
    return signed
  }

  getSignedUrl(key: string, expiresInSec: number = 10800): string {
    let signed = s3.getSignedUrl('getObject', {
      Bucket: this.bucket,
      Key: key,
      Expires: expiresInSec,
    })
    if (this.url && env.AWS_S3_ENDPOINT) {
     signed = signed.replace(`${env.AWS_S3_ENDPOINT}`, this.url);
    }
    return signed
  }

  async invalidateFiles(paths: string[]): Promise<AWS.CloudFront.Types.CreateInvalidationResult> {
    if (!this.distributionId) {
      throw new Error('Distribution ID is required to invalidate files')
    }
    return await cloudFront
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
  }

  async checkBucketExists(): Promise<boolean> {
    try {
      await s3.headBucket({ Bucket: this.bucket }).promise()
      return true
    } catch (err) {
      const error = err as AWSError
      if (error.code === 'NotFound' || error.statusCode === 404) {
        return false
      }
      throw err
    }
  }
}

export const storage = {
  attachment: new Storage(env.AWS_S3_ATTACHMENT_BUCKET, env.AWS_S3_ATTACHMENT_URL, env.AWS_CLOUDFRONT_ATTACHMENT_ID),
  signature: new Storage(env.AWS_S3_SIGNATURE_BUCKET, env.AWS_S3_SIGNATURE_URL, env.AWS_CLOUDFRONT_SIGNATURE_ID),
  document: new Storage(env.AWS_S3_DOCUMENT_BUCKET, env.AWS_S3_DOCUMENT_URL, env.AWS_CLOUDFRONT_DOCUMENT_ID),
}
