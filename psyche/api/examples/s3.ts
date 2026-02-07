import { randomUUID } from 'node:crypto'
import AWS from 'aws-sdk'

const configs = {
  credentials: {
    accessKeyId: 'key',
    secretAccessKey: 'secret',
  },
  region: 'us-east-1',
  endpoint: 'http://localhost:9090',
  s3ForcePathStyle: true,
}

const s3 = new AWS.S3(configs)

const file = await s3
  .upload({
    Bucket: 'turing-users-dev',
    Key: `example/${randomUUID()}.txt`,
    Body: 'Hello, world!',
    ContentType: 'text/plain',
  })
  .promise()

// biome-ignore lint/suspicious/noConsole: <explanation>
console.log(
  file.Location.replace(
    'http://localhost:9090/turing-users-dev',
    'https://s3.psyche.localhost/turing-users-dev',
  ),
)
