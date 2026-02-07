import fastify from 'fastify'
import 'dotenv/config'
import { createFastifyPlugin } from '@fzkit/base'
import { Env } from '@shared/infra/environment.js'
import closeWithGrace from 'close-with-grace'
import { BackendPlugin } from './plugin.js'

const app = fastify({
  logger: {
    level: 'trace',
  },
})

app.register(createFastifyPlugin(BackendPlugin))

// Cancelling the close listeners
app.addHook('onClose', async () => {
  closeListeners.uninstall()
})

// Delay is the number of milliseconds for the graceful close to finish
const closeListeners = closeWithGrace({ delay: 500 }, async ({ err, manual, signal }) => {
  if (err) {
    app.log.error(err, 'CloseWithGrace')
  } else {
    app.log.info({ manual, signal }, 'CloseWithGrace')
  }
  for (const client of app.onlineUsers.values()) {
    client.close(1000, 'Server shutting down')
  }
  await app.close()
})

app.listen({
  host: Env.HOST,
  port: Number(Env.PORT),
  listenTextResolver:
    Env.ENV === 'development' ? () => `Listening on ${Env.HOST}:${Env.PORT}` : undefined,
})
