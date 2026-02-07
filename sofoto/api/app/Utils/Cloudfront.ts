import { CloudFrontClient, CreateInvalidationCommand } from '@aws-sdk/client-cloudfront'
import Env from '@ioc:Adonis/Core/Env'

const client = new CloudFrontClient({
  region: Env.get('S3_REGION'),
  credentials: {
    accessKeyId: Env.get('S3_KEY'),
    secretAccessKey: Env.get('S3_SECRET'),
  },
})

export async function invalidateCache(path: string) {
  try {
    if (!Env.get('CLOUDFRONT_DISTRIBUTION_ID')) {
      return
    }

    const command = new CreateInvalidationCommand({
      DistributionId: Env.get('CLOUDFRONT_DISTRIBUTION_ID'),
      InvalidationBatch: {
        CallerReference: Date.now().toString(),
        Paths: {
          Quantity: 1,
          Items: [path],
        },
      },
    })

    try {
      await client.send(command)
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Erro ao invalidar cache:', err)
    }
  } catch (error) {}
}
