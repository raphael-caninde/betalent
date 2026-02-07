import {
  type CloudFrontClient,
  CreateInvalidationCommand,
  InvalidArgument,
} from '@aws-sdk/client-cloudfront'
import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  type HeadObjectCommandOutput,
  NotFound,
  PutObjectCommand,
  type PutObjectCommandInput,
  type S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { httpErrors } from '@fastify/sensible'
import { t } from 'try'
import { buildKey } from './build-key.js'
import type { DriveConfig } from './types.js'

export type { HeadObjectCommandOutput, PutObjectCommandInput } from '@aws-sdk/client-s3'

export class StorageDrive {
  readonly #cloudfrontUrl: string

  constructor(
    private readonly config: DriveConfig,
    private readonly s3: S3Client,
    private readonly cf: CloudFrontClient,
  ) {
    this.#cloudfrontUrl =
      this.config.cloudfrontUrl ?? `https://${this.config.bucket}.s3.amazonaws.com`
  }

  /**
   * From an array of strings, builds a key for the S3 bucket.
   * If the key starts with the CloudFront URL, it will be removed.
   */
  buildKey(args: string[]): string
  buildKey(...args: string[]): string
  buildKey(...args: (string | string[])[]): string {
    return buildKey(this.#cloudfrontUrl, args)
  }

  /** Gera URL pública (ou personalizada) para um objeto */
  public getUrl(keys: string[]): string {
    return new URL(this.buildKey(keys), this.#cloudfrontUrl).toString()
  }

  public getSignedUploadUrl(filename: string[], mimetype: string): Promise<string> {
    return getSignedUrl(
      this.s3,
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: this.buildKey(filename),
        ContentType: mimetype,
        ACL: 'public-read',
      }),
      { expiresIn: 300 },
    )
  }

  /** Baixa objeto e retorna como Buffer */
  private async getBody(filename: string[]) {
    const { Body } = await this.s3.send(
      new GetObjectCommand({
        Bucket: this.config.bucket,
        Key: this.buildKey(filename),
      }),
    )

    if (!Body) {
      throw httpErrors.notFound('Could you get requested object')
    }

    return Body
  }

  /** Baixa objeto e retorna como string UTF-8 */
  public async get(filename: string[]): Promise<string> {
    return (await this.getBody(filename)).transformToString('utf8')
  }

  /** Baixa objeto e retorna como Buffer */
  public async getStream(filename: string[]): Promise<Uint8Array> {
    return (await this.getBody(filename)).transformToByteArray()
  }

  /**
   * Invalida caminhos no CloudFront
   *
   * @returns true se a invalidação foi bem-sucedida, false se um ou mais caminhos não puderam ser invalidados
   */
  public async invalidateFiles(...paths: string[][]): Promise<boolean> {
    const [ok, error] = await t(
      this.cf.send(
        new CreateInvalidationCommand({
          DistributionId: this.config.distributionId,
          InvalidationBatch: {
            CallerReference: `${Date.now()}`,
            Paths: {
              Quantity: paths.length,
              Items: paths.map((p) => this.buildKey(...p)),
            },
          },
        }),
      ),
    )

    if (ok) {
      return true
    }

    // One or more files could not be invalidated
    if (error instanceof InvalidArgument) {
      return false
    }

    throw error
  }

  /**
   * Copia objeto interno no mesmo bucket
   *
   * @returns URL do objeto copiado
   */
  public async copyObject(target: string[], source: string[]): Promise<string> {
    const sourceKey = this.buildKey(this.config.bucket, ...source)
    const targetKey = this.buildKey(target)

    await this.s3.send(
      new CopyObjectCommand({
        Bucket: this.config.bucket,
        CopySource: sourceKey,
        Key: targetKey,
        ACL: 'public-read',
      }),
    )

    return targetKey
  }

  /** Faz upload de um objeto (Buffer, string ou stream) */
  async upload(
    key: string[],
    body: Buffer | string | ReadableStream,
    options?: Partial<PutObjectCommandInput>,
  ): Promise<void> {
    if (!key) {
      throw httpErrors.badRequest('Please provide a filename')
    }

    if (!body) {
      throw httpErrors.badRequest('Please provide a body')
    }

    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: this.buildKey(key),
        Body: body,
        ACL: 'public-read',
        ...options,
      }),
    )
  }

  async delete(key: string[]): Promise<void> {
    await this.s3.send(
      new DeleteObjectCommand({ Bucket: this.config.bucket, Key: this.buildKey(key) }),
    )
  }

  async head(key: string[]): Promise<HeadObjectCommandOutput | undefined> {
    const [ok, error, head] = await t(
      this.s3.send(
        new HeadObjectCommand({
          Bucket: this.config.bucket,
          Key: this.buildKey(key),
        }),
      ),
    )

    if (ok) {
      return head
    }

    if (error instanceof NotFound) {
      return undefined
    }

    throw error
  }
}
