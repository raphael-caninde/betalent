import { Connection } from 'rabbitmq-client'

// Initialize:
const rabbit = new Connection('amqp://guest:guest@localhost:5672')
rabbit.on('error', (err) => {
  // biome-ignore lint/suspicious/noConsole:
  console.log('RabbitMQ connection error', err)
})
rabbit.on('connection', () => {
  // biome-ignore lint/suspicious/noConsole:
  console.log('Connection successfully (re)established')
})

const pub = rabbit.createPublisher({
  confirm: true,
  maxAttempts: 1,
})

await pub.send('foo', { hello: 'world' })
